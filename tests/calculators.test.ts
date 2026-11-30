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
