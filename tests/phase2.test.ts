import { describe, expect, it } from "vitest"
import { PROJECT_TYPES } from "@/lib/types"
import { aisleFor } from "@/lib/aisle"
import { diyQuestions, diyVerdict } from "@/lib/diy-check"
import { applyOwned } from "@/lib/owned-qty"
import { linesByStep } from "@/lib/step-lines"
import type { EstimateLine } from "@/lib/types"

describe("phase 2", () => {
  it("gives every project four or five DIY questions from the plan", () => {
    for (const type of PROJECT_TYPES) {
      const questions = diyQuestions(type)
      expect(questions.length).toBeGreaterThanOrEqual(4)
      expect(questions.length).toBeLessThanOrEqual(5)
      expect(questions.every((question) => question.because.length > 10)).toBe(true)
    }
  })

  it("returns a verdict only after every question is answered", () => {
    const questions = diyQuestions("painting")
    expect(diyVerdict(questions, {})).toBeNull()
    const yes = Object.fromEntries(questions.map((question) => [question.id, true]))
    expect(diyVerdict(questions, yes)?.title).toBe("Good DIY project")
  })

  it("maps categories to generic aisles", () => {
    expect(aisleFor({ category: "Floor", name: "Pressure-treated 2x8" })).toBe("Lumber")
    expect(aisleFor({ category: "Floor", name: "Luxury vinyl plank" })).toBe("Flooring")
    expect(aisleFor({ category: "Roof", name: "Architectural shingles" })).toBe("Roofing")
    expect(aisleFor({ category: "Fasteners", name: "Deck screws" })).toBe("Fasteners")
  })

  it("reduces the buy quantity by what is already owned", () => {
    const line = {
      id: "floor",
      packages: 4,
      packageCoverage: 32,
      packageLabel: "sheets",
      billedQuantity: 128,
      unitPrice: 10,
      lineTotal: 1280,
      unit: "sq ft",
    } as EstimateLine
    const next = applyOwned(line, 1)
    expect(next.packages).toBe(3)
    expect(next.lineTotal).toBe(960)
  })

  it("attaches a floor line to the floor step", () => {
    const grouped = linesByStep(
      [{ id: "floor", title: "Skids and floor", detail: "Plywood is mentioned here but should not steal the roof." }, { id: "roof", title: "Roof", detail: "Shingles." }],
      [{ id: "ply", category: "Floor", name: "Plywood", notes: "Floor sheathing" } as EstimateLine],
    )
    expect(grouped.get("floor")?.map((line) => line.id)).toEqual(["ply"])
  })
})
