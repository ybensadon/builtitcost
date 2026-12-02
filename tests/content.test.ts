import { describe, expect, it } from "vitest"
import { computeEstimate, createInput } from "@/lib/estimate"
import { buildFaq, buildNarrative, buildSlug, buildTitle } from "@/lib/content"
import { stripPersonal } from "@/lib/sanitize"

describe("published page copy", () => {
  it("builds a stable descriptive slug and a narrative that cites the inputs", () => {
    const input = createInput("kitchen", {
      useSketch: false,
      lengthFt: 12,
      widthFt: 14,
      tier: "midrange",
      city: "Austin",
      state: "TX",
      regionId: "south-central",
      includeIsland: true,
    })
    const estimate = computeEstimate(input)
    expect(buildSlug(input, estimate, "k7m2q")).toBe(
      "kitchen-remodel-168-sq-ft-mid-range-austin-tx-k7m2q",
    )
    expect(buildTitle(input, estimate)).toContain("kitchen remodel")
    expect(buildTitle(input, estimate).length).toBeLessThanOrEqual(60)
    expect(buildTitle(input, estimate)).toContain("Austin, TX")
    const narrative = buildNarrative(input, estimate, "k7m2q")
    expect(narrative).toContain("168")
    expect(narrative).toContain("Austin")
    expect(narrative).toContain("not")
    expect(narrative.toLowerCase()).toContain("labor")
    const faq = buildFaq(input, estimate)
    expect(faq.length).toBeGreaterThanOrEqual(5)
    expect(faq.some((item) => item.answer.includes(String(Math.round(estimate.floorArea))))).toBe(true)
    const other = buildNarrative(
      createInput("deck", { useSketch: false, lengthFt: 20, widthFt: 12, city: "Seattle", state: "WA", tier: "premium" }),
      computeEstimate(createInput("deck", { useSketch: false, lengthFt: 20, widthFt: 12, city: "Seattle", state: "WA", tier: "premium" })),
      "p9v3k",
    )
    expect(other).not.toBe(narrative)
    expect(other).toContain("Seattle")
  })
})

describe("sanitize", () => {
  it("strips emails and phone numbers from public text", () => {
    expect(stripPersonal("Call me at (512) 555-0199 or ada@example.com about the kitchen")).toBe(
      "Call me at or about the kitchen",
    )
  })
})
