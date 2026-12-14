import { describe, expect, it } from "vitest"
import { financingFaq, remodelRoiFaq } from "@/data/planning-copy"
import {
  FinanceInputError,
  amortize,
  constructionInterest,
  costWithContingency,
  laborMidpoint,
  monthlyPayment,
} from "@/lib/financing"
import { faqPageLd } from "@/lib/jsonld"

describe("amortization", () => {
  it("uses the standard fixed-rate formula", () => {
    const raw = monthlyPayment(10_000, 6, 60)
    const growth = (1 + 0.06 / 12) ** 60
    const expected = (10_000 * (0.06 / 12) * growth) / (growth - 1)
    expect(raw).toBeCloseTo(expected, 10)
    expect(raw).toBeCloseTo(193.328, 2)

    const result = amortize({
      projectCost: 10_000,
      downPayment: 0,
      downIsPercent: false,
      annualRatePercent: 6,
      termMonths: 60,
    })
    expect(result.monthlyPayment).toBe(193.33)
    expect(result.totalOfPayments).toBe(11599.8)
    expect(result.totalInterest).toBe(1599.8)
    expect(result.totalPaid).toBe(11599.8)
    expect(result.principal).toBe(10_000)
  })

  it("divides principal evenly when the rate is zero", () => {
    const result = amortize({
      projectCost: 12_000,
      downPayment: 0,
      downIsPercent: false,
      annualRatePercent: 0,
      termMonths: 12,
    })
    expect(result.monthlyPayment).toBe(1000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPaid).toBe(12_000)
  })

  it("accepts a percent or a dollar down payment and allows paying the cost in full", () => {
    const percent = amortize({
      projectCost: 20_000,
      downPayment: 20,
      downIsPercent: true,
      annualRatePercent: 8,
      termMonths: 36,
    })
    expect(percent.downPayment).toBe(4000)
    expect(percent.principal).toBe(16_000)
    expect(percent.totalPaid).toBeCloseTo(percent.totalOfPayments + 4000, 2)

    const dollars = amortize({
      projectCost: 20_000,
      downPayment: 5_000,
      downIsPercent: false,
      annualRatePercent: 8,
      termMonths: 36,
    })
    expect(dollars.downPayment).toBe(5000)
    expect(dollars.principal).toBe(15_000)

    const paidOff = amortize({
      projectCost: 8_000,
      downPayment: 8_000,
      downIsPercent: false,
      annualRatePercent: 9,
      termMonths: 24,
    })
    expect(paidOff.principal).toBe(0)
    expect(paidOff.monthlyPayment).toBe(0)
    expect(paidOff.totalInterest).toBe(0)
    expect(paidOff.totalPaid).toBe(8000)
  })

  it("explains a down payment larger than the cost instead of silently financing $0", () => {
    expect(() =>
      amortize({
        projectCost: 8_000,
        downPayment: 9_500,
        downIsPercent: false,
        annualRatePercent: 9,
        termMonths: 24,
      }),
    ).toThrow(/larger than the project cost/)
  })

  it("does not report negative interest when a 0% payment rounds to the cent", () => {
    const result = amortize({
      projectCost: 1_000,
      downPayment: 0,
      downIsPercent: false,
      annualRatePercent: 0,
      termMonths: 12,
    })
    expect(result.totalInterest).toBe(0)
    expect(result.totalOfPayments).toBe(1_000)
    expect(result.monthlyPayment).toBe(83.33)
  })

  it("clamps APR to 36%", () => {
    const result = amortize({
      projectCost: 10_000,
      downPayment: 0,
      downIsPercent: false,
      annualRatePercent: 80,
      termMonths: 12,
    })
    expect(result.annualRatePercent).toBe(36)
    expect(result.rateClamped).toBe(true)
    const capped = amortize({
      projectCost: 10_000,
      downPayment: 0,
      downIsPercent: false,
      annualRatePercent: 36,
      termMonths: 12,
    })
    expect(result.monthlyPayment).toBe(capped.monthlyPayment)
  })

  it("rejects a negative cost, down payment, or rate", () => {
    expect(() =>
      amortize({ projectCost: -1, downPayment: 0, downIsPercent: false, annualRatePercent: 5, termMonths: 12 }),
    ).toThrow(FinanceInputError)
    expect(() =>
      amortize({ projectCost: 1000, downPayment: -5, downIsPercent: false, annualRatePercent: 5, termMonths: 12 }),
    ).toThrow(FinanceInputError)
    expect(() =>
      amortize({ projectCost: 1000, downPayment: 0, downIsPercent: false, annualRatePercent: -1, termMonths: 12 }),
    ).toThrow(FinanceInputError)
  })

  it("matches the published test vectors for payment, fee, and a construction draw", () => {
    const fifty = amortize({ projectCost: 50_000, downPayment: 0, downIsPercent: false, annualRatePercent: 10, termMonths: 120 })
    expect(fifty.monthlyPayment).toBe(660.75)
    expect(fifty.totalOfPayments).toBe(79290)
    expect(fifty.totalInterest).toBe(29290)

    const twentyFive = amortize({ projectCost: 25_000, downPayment: 0, downIsPercent: false, annualRatePercent: 6, termMonths: 60 })
    expect(twentyFive.monthlyPayment).toBe(483.32)

    const zero = amortize({ projectCost: 12_000, downPayment: 0, downIsPercent: false, annualRatePercent: 0, termMonths: 24 })
    expect(zero.monthlyPayment).toBe(500)

    const fee = amortize({ projectCost: 25_000, downPayment: 0, downIsPercent: false, annualRatePercent: 6, termMonths: 60, upfrontFeePercent: 3 })
    expect(fee.upfrontFee).toBe(750)
    expect(fee.cashReceived).toBe(24250)
    expect(fee.totalCostOfBorrowing).toBeCloseTo(fee.totalInterest + 750, 2)

    const build = constructionInterest({ loanAmount: 200_000, buildMonths: 6, annualRatePercent: 8 })
    expect(build.months.map((row) => row.drawnToDate)).toEqual([33333.33, 66666.67, 100000, 133333.33, 166666.67, 200000])
    expect(build.months.map((row) => row.interest)).toEqual([222.22, 444.44, 666.67, 888.89, 1111.11, 1333.33])
    expect(build.totalInterest).toBe(4666.66)
    expect(build.largestInterest).toBe(1333.33)

    const converted = amortize({ projectCost: 200_000, downPayment: 0, downIsPercent: false, annualRatePercent: 6, termMonths: 180 })
    expect(converted.monthlyPayment).toBe(1687.71)
    expect(costWithContingency(10_000, 10)).toBe(11000)
  })

  it("averages the labor range without adding it unless asked", () => {
    expect(laborMidpoint(1000, 3000)).toBe(2000)
    expect(laborMidpoint(0, 0)).toBe(0)
  })

  it("builds FAQPage JSON-LD that parses", () => {
    for (const faq of [financingFaq, remodelRoiFaq]) {
      const parsed = JSON.parse(JSON.stringify(faqPageLd(faq))) as { "@type": string; mainEntity: { name: string }[] }
      expect(parsed["@type"]).toBe("FAQPage")
      expect(parsed.mainEntity.length).toBe(faq.length)
      expect(parsed.mainEntity.every((item) => item.name.length > 0)).toBe(true)
    }
  })
})
