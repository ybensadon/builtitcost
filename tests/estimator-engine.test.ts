import { describe, expect, it } from "vitest"
import { rangesFor } from "@/data/estimator/per-unit-ranges"
import { DISCLAIMER, estimate } from "@/lib/estimator/engine"
import { getJobCatalog, roofSizeFromFootprint, roofSizeFromHouseSize } from "@/lib/estimator/jobs"
import { laborFactor, resolveLocation } from "@/lib/estimator/location"
import { EstimateInputError, type EstimateResult } from "@/lib/estimator/types"

const near = (a: number, b: number, tol = 10) => Math.abs(a - b) <= tol

function checkCommon(result: EstimateResult) {
  expect(result.low).toBeLessThanOrEqual(result.high)
  expect(result.labels.disclaimer).toBe("AI-assisted planning estimate, not a quote.")
  expect(result.labels.basisLine).toMatch(/^AI-assisted /)
  expect(result.labels.priceDate).toMatch(/BLS OEWS May 2025/)
  expect(result.sources.length).toBeGreaterThan(0)
  for (const source of result.sources) {
    expect(source.url).toMatch(/^https:\/\//)
    expect(source.quotes.length).toBeGreaterThan(0)
  }
  for (const line of result.lineItems) {
    expect(line.low, line.id).toBeLessThanOrEqual(line.high)
    expect(line.low, line.id).toBeGreaterThanOrEqual(0)
  }
}

describe("per-unit estimator: national", () => {
  it("returns exactly the published installed range for every roofing material (no tear-off)", () => {
    for (const row of rangesFor("roofing", "material-option")) {
      const result = estimate({ job: "roofing", size: 1000, option: row.key, tearOff: "none" })
      checkCommon(result)
      expect(result.perUnit).toMatchObject({ low: row.installed!.low, high: row.installed!.high })
      expect(result.basis).toMatchObject({ level: "national", reason: "no-location" })
    }
  })

  it("returns exactly the published installed range for every flooring material", () => {
    for (const row of rangesFor("flooring", "material-option")) {
      const result = estimate({ job: "flooring", size: 500, option: row.key })
      checkCommon(result)
      expect(result.perUnit).toMatchObject({ low: row.installed!.low, high: row.installed!.high })
      if (row.material) {
        const materials = result.lineItems.find((line) => line.kind === "materials")!
        expect(materials.rate).toMatchObject({ low: row.material.low, high: row.material.high })
      } else {
        expect(result.lineItems.find((line) => line.kind === "installed")).toBeTruthy()
        expect(result.basis.reason).toBe("no-location")
      }
    }
  })

  it("prices painting rooms at the published per-room averages", () => {
    const result = estimate({ job: "painting", mode: "rooms", rooms: { bedroom: 2, "living-room": 1 } })
    checkCommon(result)
    expect(result.low).toBe(350 * 2 + 600)
    expect(result.high).toBe(850 * 2 + 2000)
    expect(result.size).toMatchObject({ value: 3, unit: "room" })
  })

  it("uses the published room-size rows exactly and interpolates between them", () => {
    expect(estimate({ job: "painting", mode: "room-size", roomSizes: [144], scope: "walls" })).toMatchObject({ low: 380, high: 1400 })
    expect(estimate({ job: "painting", mode: "room-size", roomSizes: [144] })).toMatchObject({ low: 770, high: 2900 })
    const mid = estimate({ job: "painting", mode: "room-size", roomSizes: [362], scope: "walls" })
    expect(near(mid.low, (580 + 640) / 2)).toBe(true)
    expect(near(mid.high, (2200 + 2400) / 2)).toBe(true)
  })

  it("applies the published 10% to 50% for ceilings over 10 ft", () => {
    const result = estimate({ job: "painting", mode: "rooms", rooms: { bedroom: 1 }, highCeilings: true })
    expect(result.low).toBe(Math.round((350 * 1.1) / 10) * 10)
    expect(result.high).toBe(Math.round((850 * 1.5) / 10) * 10)
  })

  it("adds tear-off, decking, removal and subfloor at their published rates", () => {
    const base = estimate({ job: "roofing", size: 1000, tearOff: "none" })
    const withTear = estimate({ job: "roofing", size: 1000 })
    expect(withTear.low - base.low).toBe(1000)
    expect(withTear.high - base.high).toBe(3000)
    const deck = estimate({ job: "roofing", size: 1000, tearOff: "none", decking: "replace" })
    expect(deck.low - base.low).toBe(2000)
    const floor = estimate({ job: "flooring", size: 100, option: "tile", removal: "tile", subfloor: "replace" })
    expect(floor.option?.id).toBe("porcelain")
    expect(estimate({ job: "flooring", size: 500, option: "porcelain" })).toMatchObject({ low: 7500, high: 25000 })
    expect(estimate({ job: "flooring", size: 500, option: "ceramic" })).toMatchObject({ low: 6000, high: 20000 })
    expect(floor.low).toBe(Math.round((15 + 2 + 2.2) * 100 / 10) * 10)
    expect(floor.high).toBe(Math.round((50 + 7 + 4.75) * 100 / 10) * 10)
  })

  it("splits into materials and labor only with published figures", () => {
    const shingle = estimate({ job: "roofing", size: 1000, tearOff: "none" })
    expect(shingle.split.materials).toEqual({ low: 2500, high: 3000 })
    expect(shingle.split.labor).toEqual({ low: 1500, high: 3000 })
    const metal = estimate({ job: "roofing", size: 1000, option: "metal-standing-seam", tearOff: "none" })
    expect(metal.split.installedNoSplit).toEqual({ low: 9000, high: 16000 })
    expect(metal.split.labor).toEqual({ low: 0, high: 0 })
  })
})

describe("per-unit estimator: local labor", () => {
  it("adjusts only the labor part with the metro BLS factor and says so", () => {
    const national = estimate({ job: "roofing", size: 1000, tearOff: "none" })
    const local = estimate({ job: "roofing", size: 1000, tearOff: "none", location: { zip: "49503" } })
    checkCommon(local)
    const factor = laborFactor("roofers", resolveLocation({ zip: "49503" })).factor
    expect(local.split.materials).toEqual(national.split.materials)
    expect(near(local.split.labor.low, 1500 * factor)).toBe(true)
    expect(near(local.split.labor.high, 3000 * factor)).toBe(true)
    expect(local.basis).toMatchObject({ level: "metro", reason: "local-labor" })
    expect(local.labels.basisLine).toBe(
      "AI-assisted local planning estimate for ZIP 49503 (Grand Rapids-Wyoming-Kentwood, MI). Labor adjusted using May 2025 BLS wages for the metro area; materials at national average prices. Not a quote.",
    )
  })

  it("reports state when a ZIP is outside a metro area", () => {
    const result = estimate({ job: "painting", mode: "rooms", rooms: { bedroom: 1 }, location: { zip: "59301" } })
    expect(result.basis.level).toBe("state")
    expect(result.labels.basisLine).toMatch(/^AI-assisted planning estimate for Montana\. Labor adjusted using May 2025 BLS state wages \(this ZIP is not in a metro area\)/)
  })

  it("keeps an option with no published labor split at national, even with a ZIP", () => {
    const result = estimate({ job: "roofing", size: 1000, option: "metal-standing-seam", location: { zip: "10001" } })
    expect(result.basis).toMatchObject({ level: "national", reason: "no-labor-split" })
    expect(result.lineItems.every((line) => !line.adjusted)).toBe(true)
    expect(result.labels.basisLine).toMatch(/no labor share/)
  })

  it("labels a missing location plainly", () => {
    expect(estimate({ job: "flooring", size: 300 }).labels.basisLine).toBe("AI-assisted national average planning estimate. Enter a ZIP code for local labor.")
    const lost = estimate({ job: "flooring", size: 300, location: { zip: "99999" } })
    expect(lost.basis.reason).toBe("location-not-found")
    expect(lost.notes.join(" ")).toMatch(/99999/)
  })
})

describe("per-unit estimator: inputs", () => {
  it("rejects bad sizes, options and modes with the field name", () => {
    const bad = (fn: () => unknown, field: string) => {
      try {
        fn()
        throw new Error("expected an error")
      } catch (error) {
        expect(error).toBeInstanceOf(EstimateInputError)
        expect((error as EstimateInputError).field).toBe(field)
      }
    }
    bad(() => estimate({ job: "roofing", size: 50 }), "size")
    bad(() => estimate({ job: "roofing", size: Number.NaN }), "size")
    bad(() => estimate({ job: "roofing", size: 1000, option: "wood-shake" }), "option")
    bad(() => estimate({ job: "flooring", size: 300, option: "terrazzo" }), "option")
    bad(() => estimate({ job: "painting", mode: "room-size", roomSizes: [450] }), "roomSizes[0]")
    bad(() => estimate({ job: "painting", mode: "rooms", rooms: { garage: 1 } as never }), "rooms.garage")
    bad(() => estimate({ job: "kitchen" } as never), "job")
  })

  it("lists defaults so the result is never blank", () => {
    const result = estimate({ job: "roofing", size: getJobCatalog("roofing").size.default })
    expect(result.choices.find((choice) => choice.id === "option")).toMatchObject({ value: "asphalt-architectural", isDefault: true })
    expect(result.assumptions[0]).toMatch(/^Assumes: 1,675 sq ft of roof/)
  })
})

describe("catalog and helpers", () => {
  it("offers only sourced options and lists hidden ones with reasons", () => {
    const roof = getJobCatalog("roofing")
    expect(roof.options.map((option) => option.id)).not.toContain("wood-shake")
    expect(roof.hidden.map((item) => item.key)).toContain("wood-shake")
    expect(roof.options.find((option) => option.id === "asphalt-architectural")?.localAdjustment).toBe(true)
    expect(roof.options.find((option) => option.id === "metal-standing-seam")?.localAdjustment).toBe(false)
    expect(getJobCatalog("painting").rooms).toHaveLength(8)
    expect(getJobCatalog("flooring").options).toHaveLength(15)
  })

  it("sizes a roof from the house-size table or footprint and slope", () => {
    expect(roofSizeFromHouseSize(1500)).toBe(1675)
    expect(roofSizeFromHouseSize(1550)).toBe(1735)
    expect(roofSizeFromHouseSize(900)).toBeNull()
    expect(roofSizeFromFootprint(1000, 6)).toBe(1120)
    expect(roofSizeFromFootprint(1000, 0)).toBe(1000)
  })

  it("exports the required disclaimer", () => {
    expect(DISCLAIMER).toBe("AI-assisted planning estimate, not a quote.")
  })
})
