/** Fixed-rate monthly amortization. The rate is whatever the reader types. */

export const FINANCE_TERMS = [12, 24, 36, 60, 120, 180, 240, 360] as const

export type FinanceTerm = (typeof FINANCE_TERMS)[number]

/** Sample percents for the form. They are not a market quote and are not a default. */
export const EXAMPLE_RATES = [
  { id: "6", rate: 6, label: "6% example" },
  { id: "10", rate: 10, label: "10% example" },
  { id: "18", rate: 18, label: "18% example" },
] as const

export interface AmortizationInput {
  projectCost: number
  /** Dollars, or a percent of project cost when `downIsPercent` is true. */
  downPayment: number
  downIsPercent: boolean
  /** Annual rate in percent, as entered. Zero is allowed. */
  annualRatePercent: number
  termMonths: number
  /** Optional percent of the amount financed, charged up front. Blank means none. */
  upfrontFeePercent?: number
}

export interface AmortizationResult {
  projectCost: number
  downPayment: number
  principal: number
  monthlyRate: number
  monthlyPayment: number
  totalOfPayments: number
  totalInterest: number
  totalPaid: number
  annualRatePercent: number
  rateClamped: boolean
  /** Dollars. Zero when the reader leaves the fee blank. */
  upfrontFee: number
  /** Principal minus the upfront fee. */
  cashReceived: number
  /** Total interest plus the upfront fee. */
  totalCostOfBorrowing: number
}

export interface ConstructionMonth {
  month: number
  drawnToDate: number
  interest: number
}

export interface ConstructionResult {
  months: ConstructionMonth[]
  totalInterest: number
  /** Interest due in the last build month, when the full amount has been drawn. */
  largestInterest: number
}

export class FinanceInputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "FinanceInputError"
  }
}

export function roundCents(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function laborMidpoint(low: number, high: number): number {
  if (!Number.isFinite(low) || !Number.isFinite(high)) return 0
  return (low + high) / 2
}

/**
 * Standard fixed-rate payment:
 * M = P * r(1+r)^n / ((1+r)^n - 1),
 * where r is the monthly rate and n is the number of months.
 * A zero rate is principal divided by the term.
 */
export function monthlyPayment(principal: number, annualRatePercent: number, termMonths: number): number {
  if (principal <= 0 || termMonths <= 0) return 0
  const monthlyRate = annualRatePercent / 100 / 12
  if (monthlyRate === 0) return principal / termMonths
  const growth = (1 + monthlyRate) ** termMonths
  return (principal * monthlyRate * growth) / (growth - 1)
}

export function amortize(input: AmortizationInput): AmortizationResult {
  const projectCost = input.projectCost
  const termMonths = input.termMonths
  if (!Number.isFinite(projectCost) || projectCost < 0) {
    throw new FinanceInputError("Project cost has to be a number that is zero or more.")
  }
  if (!Number.isFinite(input.downPayment) || input.downPayment < 0) {
    throw new FinanceInputError("Down payment has to be a number that is zero or more.")
  }
  if (!Number.isFinite(input.annualRatePercent) || input.annualRatePercent < 0) {
    throw new FinanceInputError("Enter an interest rate of zero or more.")
  }
  if (!Number.isFinite(termMonths) || termMonths <= 0 || !Number.isInteger(termMonths)) {
    throw new FinanceInputError("Term has to be a whole number of months.")
  }
  const feePercent = input.upfrontFeePercent ?? 0
  if (!Number.isFinite(feePercent) || feePercent < 0 || feePercent > 100) {
    throw new FinanceInputError("Upfront fee has to be a percent from 0 to 100, or left blank.")
  }

  const rateClamped = input.annualRatePercent > 36
  const annualRatePercent = Math.min(36, input.annualRatePercent)
  const rawDown = input.downIsPercent ? projectCost * (input.downPayment / 100) : input.downPayment
  if (rawDown > projectCost) {
    throw new FinanceInputError("The down payment is larger than the project cost, so there is nothing left to finance.")
  }
  const downPayment = Math.min(projectCost, Math.max(0, rawDown))
  const principal = roundCents(projectCost - downPayment)
  const unrounded = monthlyPayment(principal, annualRatePercent, termMonths)
  const payment = roundCents(unrounded)
  let totalOfPayments = roundCents(payment * termMonths)
  let totalInterest = roundCents(totalOfPayments - principal)
  if (annualRatePercent === 0 || totalInterest < 0) {
    totalInterest = 0
    totalOfPayments = principal
  }
  const upfrontFee = roundCents(principal * (feePercent / 100))
  return {
    projectCost: roundCents(projectCost),
    downPayment: roundCents(downPayment),
    principal,
    monthlyRate: annualRatePercent / 100 / 12,
    monthlyPayment: payment,
    totalOfPayments,
    totalInterest,
    totalPaid: roundCents(totalOfPayments + downPayment),
    annualRatePercent,
    rateClamped,
    upfrontFee,
    cashReceived: roundCents(principal - upfrontFee),
    totalCostOfBorrowing: roundCents(totalInterest + upfrontFee),
  }
}

/** Loan amount after an optional contingency the reader types. Blank is zero. */
export function costWithContingency(cost: number, contingencyPercent: number): number {
  if (!Number.isFinite(contingencyPercent) || contingencyPercent < 0) {
    throw new FinanceInputError("Contingency has to be zero or more, or left blank.")
  }
  return roundCents(cost * (1 + contingencyPercent / 100))
}

/**
 * Interest-only construction schedule. Each month's draw is taken at the start of that month
 * and earns interest that month. Interest is paid monthly and the balance does not shrink.
 * Even draws use round(loan × month ÷ build length) so the last month is the full loan.
 */
export function constructionInterest(input: {
  loanAmount: number
  buildMonths: number
  annualRatePercent: number
  /** Percent of the loan drawn in each month. Omit for even draws. Must sum to 100. */
  drawPercents?: number[]
}): ConstructionResult {
  const loanAmount = input.loanAmount
  const buildMonths = input.buildMonths
  if (!Number.isFinite(loanAmount) || loanAmount < 0) {
    throw new FinanceInputError("Loan amount has to be a number that is zero or more.")
  }
  if (!Number.isInteger(buildMonths) || buildMonths < 1 || buildMonths > 24) {
    throw new FinanceInputError("Build length has to be a whole number of months from 1 to 24.")
  }
  if (!Number.isFinite(input.annualRatePercent) || input.annualRatePercent < 0) {
    throw new FinanceInputError("Enter an interest rate of zero or more.")
  }
  const annualRatePercent = Math.min(36, input.annualRatePercent)
  const monthlyRate = annualRatePercent / 100 / 12
  const percents = input.drawPercents
  if (percents) {
    if (percents.length !== buildMonths || percents.some((pct) => !Number.isFinite(pct) || pct < 0)) {
      throw new FinanceInputError("Enter a draw percent for each month of the build.")
    }
    const sum = percents.reduce((total, pct) => total + pct, 0)
    if (Math.abs(sum - 100) > 0.05) {
      throw new FinanceInputError("Draw percents have to add up to 100.")
    }
  }
  const rows: ConstructionMonth[] = []
  let running = 0
  for (let month = 1; month <= buildMonths; month++) {
    const drawnToDate = percents
      ? roundCents(running + (loanAmount * percents[month - 1]) / 100)
      : roundCents((loanAmount * month) / buildMonths)
    running = drawnToDate
    rows.push({ month, drawnToDate, interest: roundCents(drawnToDate * monthlyRate) })
  }
  const totalInterest = roundCents(rows.reduce((total, row) => total + row.interest, 0))
  const largestInterest = rows.reduce((max, row) => Math.max(max, row.interest), 0)
  return { months: rows, totalInterest, largestInterest }
}
