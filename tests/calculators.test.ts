import { describe, expect, it } from "vitest"
import { guideList } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { getTool, toolList } from "@/data/resources/tools"
import { projectResources } from "@/data/resources"
import {
  BAG_YIELD_CUFT,
  bagsForCubicFeet,
  concreteOrder,
  runTool,
} from "@/lib/calculators"
import { deckSection } from "@/lib/geometry"
import { PROJECT_TYPES } from "@/lib/types"
import { NATIONAL_WAGES, STATE_WAGES } from "@/data/bls-oews-kitchen-labor-index-2025"
import { hubCopy } from "@/data/hub-copy"
import { projectMeta } from "@/data/projects"
import { parseRichText } from "@/components/resources/rich-text"
import { computeEstimate, createInput } from "@/lib/estimate"
import { kitchenOptionsFromInputs, kitchenRemodelCost, stateLaborIndex, zipToState } from "@/lib/kitchen-remodel-cost"

function lengthOk(text: string) {
  expect(text.length, text).toBeGreaterThanOrEqual(140)
  expect(text.length, text).toBeLessThanOrEqual(155)
}

describe("concrete quantities", () => {
  it("uses QUIKRETE yields and rounds any remainder up", () => {
    expect(BAG_YIELD_CUFT[80]).toBe(0.6)
    expect(bagsForCubicFeet(20, 0.6)).toBe(34)
    const slab = runTool("concrete-slab", { length: 10, width: 10, thickness: 4, waste: 10 })
    const bags = slab.rows.find((row) => row.label === "80 lb bags")
    expect(bags?.value).toBe("62")
    const order = concreteOrder((10 * 10 * 4) / 12, 0.1)
    expect(order.bags60).toBe(82)
    expect(order.bags40).toBe(123)
    expect(order.netYards).toBeCloseTo(1.234567, 4)
  })

  it("matches the deck footing bag count", () => {
    const section = deckSection(16, 12, 3, true)
    const deck = runTool("deck", {
      length: 16,
      width: 12,
      height: 3,
      boardFace: 5.5,
      boardLength: 12,
      railing: "yes",
      waste: 10,
    })
    expect(deck.rows.find((row) => row.label === "Joists")?.value).toBe(String(section.joistPieces))
    expect(deck.rows.find((row) => row.label === "Footing concrete")?.value).toBe(`${section.bags} bags`)
    expect(deck.rows.find((row) => row.label === "Deck boards")?.value).toBe("39")
  })

  it("counts an 80 foot privacy fence the way the takeoff does", () => {
    const fence = runTool("fence", { length: 80, spacing: 8, style: "privacy", diameter: 8, depth: 24 })
    expect(fence.rows.find((row) => row.label === "Posts")?.value).toBe("11")
    expect(fence.rows.find((row) => row.label === "Rails")?.value).toBe("30")
    expect(fence.rows.find((row) => row.label === "Pickets")?.value).toBe("175")
    expect(fence.rows.find((row) => row.label === "Concrete, estimate allowance")?.value).toBe("22 bags")
  })
})

describe("resource pages", () => {
  it("keeps unique slugs and meta descriptions in range", () => {
    const slugs = [...toolList.map((tool) => tool.slug), ...guideList.map((guide) => guide.slug)]
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const tool of toolList) lengthOk(tool.description)
    for (const guide of guideList) lengthOk(guide.description)
    expect(toolList.length).toBeGreaterThanOrEqual(14)
    expect(guideList.length).toBeGreaterThanOrEqual(20)
  })

  it("only cites sources that exist, and links every project type", () => {
    for (const tool of toolList) {
      for (const id of tool.sources) expect(sourceById(id).url).toMatch(/^https:\/\//)
      for (const slug of tool.guideSlugs) expect(guideList.some((guide) => guide.slug === slug)).toBe(true)
    }
    for (const guide of guideList) {
      expect(guide.faq.length).toBeGreaterThanOrEqual(2)
      for (const id of guide.sources) expect(sourceById(id).url).toMatch(/^https:\/\//)
      for (const slug of guide.toolSlugs) expect(getTool(slug)).toBeTruthy()
    }
    for (const type of PROJECT_TYPES) {
      const links = projectResources[type]
      expect(links.tools.length + links.guides.length).toBeGreaterThan(0)
    }
  })
})

describe("kitchen remodel cost calculator", () => {
  const tool = getTool("kitchen-remodel-cost-calculator")!
  const defaults = kitchenOptionsFromInputs(tool.defaults)
  const costPage = computeEstimate(
    createInput("kitchen", { useSketch: false, lengthFt: 12, widthFt: 14, tier: "midrange", regionId: "national" }),
  )

  it("uses the approved copy, a unique slug, and cited sources", () => {
    expect(tool.slug).toBe("kitchen-remodel-cost-calculator")
    expect(tool.kind).toBe("kitchen-remodel")
    expect(tool.name).toBe("Kitchen remodel cost calculator")
    expect(tool.title).toBe("Kitchen remodel cost calculator")
    expect(`${tool.title} · BuildItCost`.length).toBe(45)
    expect(tool.description).toBe(
      "Kitchen remodel cost calculator: 2026 estimate by size, tier, and state, with materials, labor, permits, and contingency. AI-assisted, not a quote.",
    )
    lengthOk(tool.description)
    expect(toolList.filter((item) => item.slug === tool.slug)).toHaveLength(1)
    expect(tool.group).toBe("interior")
    expect(tool.costPages).toEqual(["kitchen", "counters", "cabinets"])
    for (const id of ["homeguide-kitchen", "angi-kitchen", "cvv-2025-kitchen-major-midrange", "bls-oews-carpenters", "bls-oews-electricians", "bls-oews-plumbers", "bls-oews-tile-setters", "bls-oews-state-2025"]) {
      expect(tool.sources).toContain(id)
    }
    for (const id of tool.sources) expect(sourceById(id).url).toMatch(/^https:\/\//)
    const guide = guideList.find((item) => item.slug === "kitchen-remodel-cost-breakdown")!
    expect(guide.toolSlugs).toContain(tool.slug)
    const copy = JSON.stringify(tool).toLowerCase()
    expect(copy).not.toContain("free calculator")
    expect(copy).toContain("ai-assisted planning estimate from cited public sources, not a quote.")
  })

  it("opens on the cost page's mid-range 168 sq ft kitchen: $20,678.21 materials and $21,000–$31,080 labor", () => {
    expect(defaults).toMatchObject({ lengthFt: 12, widthFt: 14, tier: "midrange", layout: "island", cabinets: "replace", appliances: false })
    const result = kitchenRemodelCost(defaults)
    expect(costPage.materialTotal).toBe(20678.21)
    expect(result.materials).toBe(20678.21)
    expect(result.materials).toBe(costPage.materialTotal)
    expect(result.labor).toMatchObject({ low: 21000, likely: 26040, high: 31080 })
    expect([result.labor.low, result.labor.high]).toEqual([costPage.laborLow, costPage.laborHigh])
    expect(result.lines.map((line) => line.id)).toEqual(costPage.lines.map((line) => line.id))
    const rows = runTool("kitchen-remodel", tool.defaults).rows
    expect(rows.find((row) => row.label === "Materials")?.value).toBe("$20,678.21")
    expect(rows.find((row) => row.label === "Labor")?.value).toBe("$21,000–$31,080")
    expect(rows.find((row) => row.label === "State labor index")?.value).toBe("1.00")
  })

  it("adds HomeGuide's $500–$1,500 permits and a 5% contingency on top", () => {
    const result = kitchenRemodelCost(defaults)
    expect(result.permits).toEqual({ low: 500, likely: 1000, high: 1500 })
    expect(result.contingency).toBe(Math.round(0.05 * (20678.21 + 26040 + 1000) * 100) / 100)
    expect(result.contingency).toBe(2385.91)
    expect(result.total).toEqual({ low: 44564.12, likely: 50104.12, high: 55644.12 })
    expect(result.total.likely).toBeGreaterThan(costPage.materialTotal + (costPage.laborLow + costPage.laborHigh) / 2)
  })

  it("moves labor only with the state index", () => {
    const national = kitchenRemodelCost({ ...defaults, state: "national" })
    expect(national.state.index).toBe(1)
    expect(national.labor.low).toBe(21000)
    const fixture = kitchenRemodelCost({ ...defaults, laborIndex: 1.25 })
    expect(fixture.materials).toBe(20678.21)
    expect(fixture.labor.low).toBe(26250)
    expect(fixture.labor.high).toBe(38850)
    const california = kitchenRemodelCost({ ...defaults, state: "CA" })
    expect(california.materials).toBe(20678.21)
    expect(california.labor.low).toBe(Math.round(21000 * california.state.index * 100) / 100)
    expect(california.state.index).toBeGreaterThan(1)
  })

  it("drops cabinet materials and cabinet labor when the cabinets stay", () => {
    const keep = kitchenRemodelCost({ ...defaults, cabinets: "keep" })
    expect(keep.lines.some((line) => line.category === "Cabinets")).toBe(false)
    expect(keep.materials).toBeLessThan(20678.21)
    expect(keep.labor.low).toBeLessThan(21000)
    expect(keep.labor.high).toBeLessThan(31080)
    // 22 ft run: 26 doors and 9 drawer fronts at $40–$70 each.
    expect(keep.labor.deductions[0]).toMatchObject({ low: 1400, high: 2450 })
    expect(keep.permits).toEqual({ low: 0, likely: 0, high: 0 })
  })

  it("prices refacing with doors and veneer, not new boxes", () => {
    const reface = kitchenRemodelCost({ ...defaults, cabinets: "reface" })
    const ids = reface.lines.map((line) => line.materialId)
    expect(ids).not.toContain("cabinet-base")
    expect(ids).not.toContain("cabinet-wall")
    expect(ids).toEqual(expect.arrayContaining(["cabinet-door", "drawer-front", "reface-veneer"]))
    expect(reface.materials).toBeLessThan(20678.21)
  })

  it("adds the $2,500–$6,800 HomeGuide appliance package only when it is turned on", () => {
    const off = kitchenRemodelCost(defaults)
    expect(off.allowances).toEqual([])
    const on = kitchenRemodelCost({ ...defaults, appliances: true })
    expect(on.allowances).toHaveLength(1)
    expect(on.allowances[0]).toMatchObject({ low: 2500, likely: 4650, high: 6800 })
    expect(on.materials).toBe(off.materials)
    expect(on.labor).toEqual(off.labor)
    expect(on.total.low - off.total.low).toBeCloseTo(2500, 2)
    expect(on.total.high - off.total.high).toBeCloseTo(6800, 2)
  })

  it("subtracts component labor for each scope turned off", () => {
    const bare = kitchenRemodelCost({ ...defaults, flooring: false, backsplash: false, counter: "none" })
    expect(bare.lines.some((line) => ["Floor", "Backsplash", "Counters"].includes(line.category))).toBe(false)
    // Flooring 168 sq ft × $4–$7, backsplash 33 sq ft × $14–$24, counter 64.2 sq ft × $18–$32.
    expect(bare.labor.low).toBeCloseTo(21000 - 672 - 462 - 1155.6, 2)
    expect(bare.labor.high).toBeCloseTo(31080 - 1176 - 792 - 2054.4, 2)
  })

  it("maps a ZIP to a state and falls back on a bad ZIP", () => {
    expect(zipToState("02134")).toBe("MA")
    expect(zipToState("94110")).toBe("CA")
    expect(zipToState("1234")).toBeNull()
    expect(zipToState("00000")).toBeNull()
    expect(stateLaborIndex("TX", "02134").code).toBe("MA")
    expect(stateLaborIndex("TX", "abcde").code).toBe("TX")
    expect(stateLaborIndex("ZZ", "").code).toBe("national")
    const rows = runTool("kitchen-remodel", { ...tool.defaults, zip: "02134" }).rows
    expect(rows.find((row) => row.label === "State labor index")?.detail).toContain("Massachusetts, from ZIP prefix 021")
    expect(runTool("kitchen-remodel", { ...tool.defaults, zip: "" }).prompt).toBeUndefined()
  })
})

describe("BLS state labor index for kitchen trades", () => {
  it("uses the published May 2025 national medians", () => {
    expect(NATIONAL_WAGES).toEqual({ carpenters: 29.12, electricians: 30.38, plumbers: 30.67, tileSetters: 26.77 })
    expect(Object.keys(STATE_WAGES)).toHaveLength(51)
    expect(STATE_WAGES.DC.name).toBe("District of Columbia")
  })

  it("averages the four trades and divides by the U.S. average", () => {
    const ca = STATE_WAGES.CA.wages
    const expected = (ca.carpenters! + ca.electricians! + ca.plumbers! + ca.tileSetters!) / (29.12 + 30.38 + 30.67 + 26.77)
    expect(stateLaborIndex("CA").index).toBeCloseTo(expected, 3)
    expect(stateLaborIndex("CA").wages).toHaveLength(4)
  })

  it("drops a trade BLS does not publish from both sides", () => {
    expect(STATE_WAGES.AK.wages.tileSetters).toBeNull()
    const ak = STATE_WAGES.AK.wages
    const index = stateLaborIndex("AK")
    expect(index.dropped).toEqual(["Tile and stone setters"])
    expect(index.wages.map((item) => item.key)).toEqual(["carpenters", "electricians", "plumbers"])
    expect(index.index).toBeCloseTo((ak.carpenters! + ak.electricians! + ak.plumbers!) / (29.12 + 30.38 + 30.67), 3)
  })
})

describe("/kitchen-remodel-cost title and description", () => {
  it("uses the approved strings and links the calculator from the hub copy", () => {
    const kitchen = projectMeta("kitchen")
    expect(kitchen.guideTitle).toBe("Kitchen remodel cost by size and tier (2026)")
    expect(`${kitchen.guideTitle} · BuildItCost`.length).toBe(58)
    expect(kitchen.guideTitle.toLowerCase()).not.toContain("calculator")
    expect(kitchen.guideDescription).toBe(
      "Mid-range 168 sq ft kitchen: $20,678.21 in materials and $21,000–$31,080 in labor, national, November 2026. Cited public sources, not quotes.",
    )
    expect(kitchen.guideDescription.length).toBe(141)
    const text = hubCopy.kitchen.paragraphs.join(" ")
    expect(text).toContain("[[tool:kitchen-remodel-cost-calculator|kitchen remodel cost calculator]]")
    const link = hubCopy.kitchen.paragraphs.flatMap(parseRichText).find((part) => part.kind === "link" && part.href === "/tools/kitchen-remodel-cost-calculator")
    expect(link).toMatchObject({ label: "kitchen remodel cost calculator" })
  })
})
