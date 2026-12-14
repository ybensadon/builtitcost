/**
 * Recalibration check (spec section 5): the new engine at the calibration.txt typical rows, national,
 * lands inside the public per-unit ranges, where the old engine sat above them. Old figures are the old
 * engine's own output recorded in docs/estimator/calibration.md (mid-range tier, national, Dec 13, 2026).
 */
import { describe, expect, it } from "vitest"
import { estimate } from "@/lib/estimator/engine"

describe("calibration against the spec section 5 rows", () => {
  it("roofing: 1,252 sq ft architectural shingles sits inside HomeGuide's $4-$6 per sq ft (old engine: $6.05-$7.45)", () => {
    const result = estimate({ job: "roofing", size: 1252, tearOff: "none" })
    expect(result.perUnit).toMatchObject({ low: 4, high: 6 })
    expect([result.low, result.high]).toEqual([5010, 7510])
    // With one layer torn off: $5-$9 per sq ft = $500-$900 per square, inside HomeGuide's
    // "Total cost to replace $400 - $900" per square (removal + materials + labor).
    const torn = estimate({ job: "roofing", size: 1252 })
    expect(torn.perUnit.low).toBeGreaterThanOrEqual(4)
    expect(torn.perUnit.high).toBeLessThanOrEqual(9)
  })

  it("painting: a 320 sq ft living room matches HomeGuide's living-room figures (old engine: $2,776-$4,139)", () => {
    const rooms = estimate({ job: "painting", mode: "rooms", rooms: { "living-room": 1 } })
    expect([rooms.low, rooms.high]).toEqual([600, 2000])
    // Walls only, interpolated from the room-size table, vs HomeGuide's separate "Average (320 SF) $550 - $2,100"
    // living-room row: within 10% at both ends.
    const walls = estimate({ job: "painting", mode: "room-size", roomSizes: [320], scope: "walls" })
    expect(Math.abs(walls.low - 550) / 550).toBeLessThan(0.1)
    expect(Math.abs(walls.high - 2100) / 2100).toBeLessThan(0.1)
    // Old engine labor alone was $2.60-$4.20 per sq ft of painted surface, above the published $1-$3.
    const labor = rooms.split.labor
    expect(labor.high).toBeLessThan(2215)
  })

  it("flooring: 396 sq ft engineered wood spans HomeGuide's $7-$20 per sq ft (old engine: $15.29-$18.29)", () => {
    const result = estimate({ job: "flooring", size: 396, option: "engineered-wood" })
    expect(result.perUnit).toMatchObject({ low: 7, high: 20 })
    expect([result.low, result.high]).toEqual([2770, 7920])
  })
})
