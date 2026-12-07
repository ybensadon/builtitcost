import { describe, expect, it } from "vitest"
import { PAINT_COVERAGE_SQFT } from "@/data/prices"
import { computeEstimate, createInput, indexability } from "@/lib/estimate"
import {
  deckSection,
  defaultOpeningArea,
  pitchFactor,
  roofSection,
  uniqueWallLength,
  wallFaceLength,
} from "@/lib/geometry"
import { PROJECT_TYPES, type SketchRoom } from "@/lib/types"

function line(project: ReturnType<typeof computeEstimate>, id: string) {
  const found = project.lines.find((item) => item.id === id)
  expect(found, id).toBeTruthy()
  return found!
}

describe("geometry", () => {
  it("counts a shared wall once for framing and twice for finish faces", () => {
    const rooms: SketchRoom[] = [
      { id: "a", name: "A", x: 0, y: 0, length: 10, width: 10 },
      { id: "b", name: "B", x: 10, y: 0, length: 10, width: 10 },
    ]
    expect(uniqueWallLength(rooms)).toBeCloseTo(70, 5)
    expect(wallFaceLength(rooms)).toBeCloseTo(80, 5)
  })

  it("uses a pitch factor of about 1.118 for a 6/12 roof", () => {
    expect(pitchFactor(6)).toBeCloseTo(Math.sqrt(180) / 12, 5)
    const section = roofSection(40, 25, 6)
    expect(section.area).toBeCloseTo(1000 * pitchFactor(6), 4)
    expect(section.waste).toBeCloseTo(0.14, 5)
  })
})

describe("quantity takeoffs", () => {
  it("orders tile flooring in full boxes after waste", () => {
    const estimate = computeEstimate(
      createInput("flooring", {
        useSketch: false,
        lengthFt: 10,
        widthFt: 20,
        tier: "midrange",
        floorMaterial: "tile",
        regionId: "national",
      }),
    )
    const field = line(estimate, "floor")
    expect(field.netQuantity).toBe(200)
    expect(field.wasteFactor).toBeCloseTo(0.12, 5)
    expect(field.orderQuantity).toBeCloseTo(224, 5)
    expect(field.packages).toBe(15)
    expect(field.billedQuantity).toBe(225)
    expect(field.lineTotal).toBeCloseTo(225 * field.unitPrice, 2)
  })

  it("rounds paint to whole gallons from coverage and coats", () => {
    const estimate = computeEstimate(
      createInput("painting", {
        useSketch: false,
        lengthFt: 10,
        widthFt: 10,
        heightFt: 8,
        tier: "midrange",
        coats: 2,
        includeCeiling: true,
        includeTrim: false,
        regionId: "national",
      }),
    )
    const openings = defaultOpeningArea("painting", 10, 10, 8)
    const netWall = 40 * 8 - openings
    const coverage = PAINT_COVERAGE_SQFT.midrange
    const walls = line(estimate, "paint-walls")
    const ceiling = line(estimate, "paint-ceiling")
    expect(walls.packages).toBe(Math.ceil((netWall * 2) / coverage - 1e-9))
    expect(walls.packages).toBe(2)
    expect(ceiling.packages).toBe(1)
    expect(estimate.materialTotal).toBeCloseTo(
      estimate.lines.reduce((sum, item) => sum + item.lineTotal, 0),
      2,
    )
    expect(estimate.laborLow).toBeGreaterThan(0)
    expect(estimate.laborHigh).toBeGreaterThan(estimate.laborLow)
  })

  it("rounds drywall up to whole 4×8 sheets", () => {
    const estimate = computeEstimate(
      createInput("drywall", {
        useSketch: false,
        lengthFt: 10,
        widthFt: 10,
        heightFt: 8,
        tier: "midrange",
        includeCeiling: true,
        regionId: "national",
      }),
    )
    const openings = defaultOpeningArea("drywall", 10, 10, 8)
    const board = 40 * 8 - openings + 100
    const sheets = line(estimate, "sheets")
    expect(sheets.packages).toBe(Math.ceil((board / 32) * 1.1 - 1e-9))
    expect(sheets.packages).toBe(14)
    expect(line(estimate, "screws").netQuantity).toBeCloseTo(board / 250, 2)
  })

  it("counts deck joists, boards, and concrete bags", () => {
    const section = deckSection(16, 12, 3, true)
    expect(section.joistPieces).toBe(13)
    expect(section.joistLinFt).toBe(156)
    expect(section.bags).toBe(37)
    const estimate = computeEstimate(
      createInput("deck", {
        useSketch: false,
        lengthFt: 16,
        widthFt: 12,
        heightFt: 3,
        tier: "midrange",
        includeRailing: true,
        regionId: "national",
      }),
    )
    expect(line(estimate, "joists").orderQuantity).toBe(156)
    expect(line(estimate, "concrete").packages).toBe(39)
    const boards = line(estimate, "decking")
    expect(boards.packages).toBe(Math.ceil((192 * 1.1) / 5.5 - 1e-9))
    expect(boards.notes).toContain("5.5")
  })

  it("increases roof area and bundle count with pitch", () => {
    const low = computeEstimate(
      createInput("roofing", {
        useSketch: false,
        lengthFt: 40,
        widthFt: 25,
        pitchRise: 4,
        tier: "midrange",
        regionId: "national",
      }),
    )
    const steep = computeEstimate(
      createInput("roofing", {
        useSketch: false,
        lengthFt: 40,
        widthFt: 25,
        pitchRise: 6,
        tier: "midrange",
        regionId: "national",
      }),
    )
    const shingles = line(steep, "shingles")
    const section = roofSection(40, 25, 6)
    const order = section.area * (1 + section.waste)
    expect(shingles.packages).toBe(Math.ceil(order / (100 / 3) - 1e-9))
    expect(shingles.packages).toBe(39)
    expect(line(steep, "shingles").billedQuantity).toBeGreaterThan(line(low, "shingles").billedQuantity)
    expect(steep.laborBasis).toContain("square")
    expect(steep.laborQuantity).toBeCloseTo(section.area / 100, 2)
  })

  it("prices an optional basement egress window as the unit only, using HomeGuide's published range", () => {
    const omitted = computeEstimate(
      createInput("basement", { useSketch: false, includeEgress: false, tier: "midrange", regionId: "national" }),
    )
    expect(omitted.lines.some((item) => item.id === "egress")).toBe(false)

    const budget = computeEstimate(
      createInput("basement", { useSketch: false, includeEgress: true, tier: "budget", regionId: "national" }),
    )
    const mid = computeEstimate(
      createInput("basement", { useSketch: false, includeEgress: true, tier: "midrange", regionId: "national" }),
    )
    const premium = computeEstimate(
      createInput("basement", { useSketch: false, includeEgress: true, tier: "premium", regionId: "national" }),
    )
    expect(line(budget, "egress").notes).toMatch(/window unit only/i)
    expect(line(budget, "egress").billedQuantity).toBe(1)
    expect(line(budget, "egress").lineTotal).toBe(1000)
    expect(line(mid, "egress").lineTotal).toBe(2250)
    expect(line(premium, "egress").lineTotal).toBe(3500)
  })
})

describe("pricing edits", () => {
  it("prices every project type, with premium above budget and labor kept separate", () => {
    for (const projectType of PROJECT_TYPES) {
      const budget = computeEstimate(createInput(projectType, { useSketch: false, tier: "budget", regionId: "national" }))
      const mid = computeEstimate(createInput(projectType, { useSketch: false, tier: "midrange", regionId: "national" }))
      const premium = computeEstimate(createInput(projectType, { useSketch: false, tier: "premium", regionId: "national" }))
      const priced = budget.lines.filter((item) => item.lineTotal > 0).length
      const minimum = projectType === "windows" || projectType === "counters" ? 3 : 4
      expect(priced, projectType).toBeGreaterThanOrEqual(minimum)
      expect(premium.materialTotal).toBeGreaterThan(mid.materialTotal)
      expect(mid.materialTotal).toBeGreaterThan(budget.materialTotal)
      expect(mid.laborHigh).toBeGreaterThan(mid.laborLow)
      expect(mid.laborLow).not.toBe(mid.materialTotal)
    }
  })

  it("applies a regional multiplier without folding labor into materials", () => {
    const national = computeEstimate(
      createInput("kitchen", { useSketch: false, tier: "midrange", regionId: "national", lengthFt: 12, widthFt: 14 }),
    )
    const midwest = computeEstimate(
      createInput("kitchen", { useSketch: false, tier: "midrange", regionId: "midwest", lengthFt: 12, widthFt: 14 }),
    )
    const ratio = midwest.materialTotal / national.materialTotal
    expect(ratio).toBeGreaterThan(0.9)
    expect(ratio).toBeLessThan(0.96)
    expect(midwest.laborHigh).toBeLessThan(national.laborHigh)
    expect(midwest.materialTotal).toBeCloseTo(
      midwest.lines.reduce((sum, item) => sum + item.lineTotal, 0),
      2,
    )
  })

  it("recalculates when a quantity changes, a line is removed, or a custom line is added", () => {
    const base = computeEstimate(
      createInput("kitchen", { useSketch: false, tier: "midrange", regionId: "national", lengthFt: 12, widthFt: 14 }),
    )
    const cabinets = line(base, "cabinet-base")
    const edited = computeEstimate(
      createInput("kitchen", {
        useSketch: false,
        tier: "midrange",
        regionId: "national",
        lengthFt: 12,
        widthFt: 14,
        edits: { "cabinet-base": { orderQuantity: 10 } },
      }),
    )
    const editedCabinets = line(edited, "cabinet-base")
    expect(editedCabinets.orderQuantity).toBe(10)
    expect(editedCabinets.lineTotal).toBeCloseTo(10 * editedCabinets.unitPrice, 2)
    expect(edited.materialTotal).toBeLessThan(base.materialTotal)
    expect(edited.materialTotal).toBeCloseTo(base.materialTotal - cabinets.lineTotal + editedCabinets.lineTotal, 2)

    const removed = computeEstimate(
      createInput("kitchen", {
        useSketch: false,
        tier: "midrange",
        regionId: "national",
        lengthFt: 12,
        widthFt: 14,
        edits: { "cabinet-base": { removed: true } },
      }),
    )
    expect(removed.lines.some((item) => item.id === "cabinet-base")).toBe(false)
    expect(removed.materialTotal).toBeCloseTo(base.materialTotal - cabinets.lineTotal, 2)

    const custom = computeEstimate(
      createInput("kitchen", {
        useSketch: false,
        tier: "midrange",
        regionId: "national",
        lengthFt: 12,
        widthFt: 14,
        customLines: [{ id: "custom-1", name: "Range hood duct", category: "Fixtures", unit: "each", quantity: 2, unitPrice: 50 }],
      }),
    )
    expect(line(custom, "custom-1").lineTotal).toBe(100)
    expect(custom.materialTotal).toBeCloseTo(base.materialTotal + 100, 2)
  })

  it("swaps a flooring material and keeps the takeoff priced", () => {
    const swapped = computeEstimate(
      createInput("flooring", {
        useSketch: false,
        lengthFt: 12,
        widthFt: 15,
        tier: "midrange",
        floorMaterial: "engineered",
        regionId: "national",
        edits: { floor: { materialId: "floor-lvp", tier: "budget" } },
      }),
    )
    const field = line(swapped, "floor")
    expect(field.materialId).toBe("floor-lvp")
    expect(field.tier).toBe("budget")
    expect(field.name.toLowerCase()).toContain("lvp")
    expect(field.lineTotal).toBeGreaterThan(0)
    expect(swapped.lines.some((item) => item.id === "floor-underlayment")).toBe(true)
  })

  it("marks a tiny or stripped estimate as not indexable", () => {
    const tiny = computeEstimate(createInput("painting", { useSketch: false, lengthFt: 3, widthFt: 3, heightFt: 8 }))
    expect(tiny.indexable).toBe(false)
    expect(tiny.noindexReason).toMatch(/20 square feet/)
    expect(indexability(200, [], 0).indexable).toBe(false)
  })
})
