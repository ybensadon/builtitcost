import { describe, expect, it } from "vitest"
import { difficulty } from "@/data/difficulty"
import { PROJECT_TYPES } from "@/lib/types"
import { wasteSentence } from "@/lib/waste-copy"
import type { EstimateLine } from "@/lib/types"

describe("difficulty", () => {
  it("rates every project type from existing plan copy", () => {
    for (const type of PROJECT_TYPES) {
      expect(difficulty[type].level).toMatch(/Easy|Moderate|Hard/)
      expect(difficulty[type].basis.length).toBeGreaterThan(8)
      expect(difficulty[type].note.length).toBeGreaterThan(8)
    }
  })
})

describe("waste sentence", () => {
  it("says what you measured and what to buy", () => {
    const line = {
      netQuantity: 96,
      wasteFactor: 0.1,
      packageCoverage: 32,
      packageLabel: "sheets",
      packages: 4,
      billedQuantity: 128,
      unit: "sq ft",
    } as EstimateLine
    expect(wasteSentence(line)).toBe("3 sheets + 10% for cuts, so buy 4 sheets")
  })

  it("says linear ft instead of lin ft", () => {
    const line = {
      netQuantity: 24,
      wasteFactor: 0,
      packageCoverage: null,
      packageLabel: null,
      packages: null,
      billedQuantity: 24,
      unit: "lin ft",
    } as EstimateLine
    expect(wasteSentence(line)).toContain("linear ft")
    expect(wasteSentence(line)).not.toContain("lin ft")
  })
})
