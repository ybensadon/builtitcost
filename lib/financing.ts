/** Fixed-rate monthly amortization. The rate is whatever the reader types. */

export const FINANCE_TERMS = [12, 24, 36, 60, 120, 180] as const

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
  }
}
