import { describe, expect, it } from "vitest"
import { projectList, defaultVariant } from "@/data/projects"
import { getMaterial } from "@/data/prices"
import { computeEstimate, createInput } from "@/lib/estimate"
import { planConcretePour, mixFeeIdFor } from "@/lib/concrete-order"
import { MAX_DERIVED_RUN_FT } from "@/lib/job-metrics"
import { startInput } from "@/lib/planning"
import type { ProjectType } from "@/lib/types"

type Tier = "budget" | "midrange" | "premium"
const TIERS: Tier[] = ["budget", "midrange", "premium"]

function total(type: ProjectType, lengthFt: number, widthFt: number, extra: { variant?: string; tier?: Tier; regionId?: string; heightFt?: number } = {}) {
  return computeEstimate(
    createInput(type, { useSketch: false, lengthFt, widthFt, tier: extra.tier ?? "midrange", regionId: extra.regionId ?? "national", variant: extra.variant, heightFt: extra.heightFt }),
  )
}

function sweep(from: number, to: number, step: number): number[] {
  const out: number[] = []
  for (let value = from; value <= to + 1e-9; value += step) out.push(Math.round(value * 100) / 100)
  return out
}

describe("concrete pricing never drops as the pour grows", () => {
  const cases: { type: ProjectType; variant: string; width: number; lengths: number[] }[] = [
    { type: "concrete", variant: "slab-4", width: 10, lengths: sweep(2, 80, 0.5) },
    { type: "concrete", variant: "slab-4", width: 12, lengths: sweep(2, 80, 0.5) },
    { type: "concrete", variant: "slab-6", width: 10, lengths: sweep(2, 60, 0.5) },
    { type: "driveway", variant: "concrete", width: 10, lengths: sweep(10, 120, 0.5) },
    { type: "driveway", variant: "concrete", width: 16, lengths: sweep(10, 120, 0.5) },
  ]
  for (const tier of TIERS) {
    for (const regionId of ["national", "midwest"]) {
      it(`${tier}, ${regionId}: slab and driveway totals only rise with length`, () => {
        for (const item of cases) {
          let previous = 0
          let previousLength = 0
          for (const length of item.lengths) {
            const value = total(item.type, length, item.width, { variant: item.variant, tier, regionId }).materialTotal
            expect(value, `${item.type} ${item.variant} ${item.width} wide, ${previousLength} -> ${length} ft`).toBeGreaterThanOrEqual(previous)
            previous = value
            previousLength = length
          }
        }
      })
    }
  }

  it("keeps the QA cases in order: 12x12 <= 12x16, 16x10 <= 20x10, and a longer driveway costs more", () => {
    expect(total("concrete", 12, 12, { variant: "slab-4" }).materialTotal).toBeLessThanOrEqual(total("concrete", 12, 16, { variant: "slab-4" }).materialTotal)
    expect(total("concrete", 16, 10, { variant: "slab-4" }).materialTotal).toBeLessThanOrEqual(total("concrete", 20, 10, { variant: "slab-4" }).materialTotal)
    expect(total("driveway", 30, 10, { variant: "concrete" }).materialTotal).toBeLessThan(total("driveway", 40, 10, { variant: "concrete" }).materialTotal)
  })

  it("lists the cheaper way to buy: bags for a small pad, ready-mix with HomeGuide's fees for a bigger one", () => {
    const small = total("concrete", 8, 8, { variant: "slab-4" })
    expect(small.lines.find((line) => line.id === "mix")?.materialId).toBe("concrete-bag")
    expect(small.lines.find((line) => line.id === "mix")?.notes).toMatch(/^80 lb bags\./)
    expect(small.lines.some((line) => line.id === "short-load")).toBe(false)

    const big = total("concrete", 12, 16, { variant: "slab-4" })
    const mix = big.lines.find((line) => line.id === "mix")!
    expect(mix.materialId).toBe("ready-mix")
    expect(mix.notes).toMatch(/^Ready-mix delivery\./)
    // 2.37 yd of pour + 8% waste, rounded up to a quarter yard, is 2.75 yd.
    expect(mix.billedQuantity).toBe(2.75)
    const adder = big.lines.find((line) => line.id === "short-load")!
    expect(adder.unitPrice).toBe(53)
    expect(adder.billedQuantity).toBe(2.75)
    const fee = big.lines.find((line) => line.id === "mix-fee")!
    expect(fee.materialId).toBe("mix-fee-2yd")
    expect(fee.lineTotal).toBe(100)
  })

  it("prices a full 10 yard truck, with no adder, when that costs less than a short load", () => {
    // About 8 yd of pour at mid-range: a 10 yd truck beats a 8.75 yd short load with the adder.
    const plan = planConcretePour(8, "midrange")
    expect(plan.method).toBe("ready-mix")
    expect(plan.fullTruck).toBe(true)
    expect(plan.orderYards).toBe(10)
    expect(plan.mixFeeId).toBeNull()
    const slab = total("concrete", 36, 20, { variant: "slab-4" })
    expect(slab.lines.some((line) => line.id === "short-load")).toBe(false)
  })

  it("looks up the on-site mixing fee from HomeGuide's table", () => {
    expect(mixFeeIdFor(0.75)).toBeNull()
    expect(mixFeeIdFor(1)).toBe("mix-fee-1yd")
    expect(mixFeeIdFor(1.75)).toBe("mix-fee-1yd")
    expect(mixFeeIdFor(2)).toBe("mix-fee-2yd")
    expect(mixFeeIdFor(6.75)).toBe("mix-fee-6yd")
    expect(mixFeeIdFor(7)).toBeNull()
    expect([1, 2, 3, 4, 5, 6].map((yd) => getMaterial(`mix-fee-${yd}yd`).prices.midrange)).toEqual([110, 100, 90, 80, 70, 60])
    expect(getMaterial("short-load-adder").prices.midrange).toBe(53)
  })
})

describe("windows typical rows price the variant they name", () => {
  const windows = projectList.find((project) => project.type === "windows")!

  it("gives every row a variant and a distinct label", () => {
    expect(windows.typical.map((row) => row.variant)).toEqual(["dh", "dh", "slider"])
    expect(new Set(windows.typical.map((row) => row.label)).size).toBe(windows.typical.length)
  })

  it("prices patio doors as patio doors, not as the five-window row", () => {
    const [, five, doors] = windows.typical
    const fiveWindows = total("windows", five.length, five.width, { variant: five.variant })
    const patioDoors = total("windows", doors.length, doors.width, { variant: doors.variant })
    expect(patioDoors.materialTotal).not.toBe(fiveWindows.materialTotal)
    expect(patioDoors.lines.find((line) => line.id === "units")?.materialId).toBe("window-slider")
    expect(patioDoors.lines.find((line) => line.id === "units")?.billedQuantity).toBe(3)
    expect(fiveWindows.lines.find((line) => line.id === "units")?.billedQuantity).toBe(5)
  })
})

describe("vanity typical rows map to real, different vanities", () => {
  const vanity = projectList.find((project) => project.type === "vanity")!
  const price = (row: (typeof vanity.typical)[number], tier: Tier = "midrange") =>
    total("vanity", row.length, row.width, { variant: row.variant, tier }).materialTotal

  it("prices the three rows differently, rising with size", () => {
    expect(vanity.typical.map((row) => row.variant)).toEqual(["single-36", "single", "double"])
    expect(new Set(vanity.typical.map((row) => row.label)).size).toBe(3)
    const [small, mid, large] = vanity.typical.map((row) => price(row))
    expect(small).toBeLessThan(mid)
    expect(mid).toBeLessThan(large)
  })

  it("uses existing price items: the 36 in cabinet, the tier's cabinet, and two of them", () => {
    const [small, mid, large] = vanity.typical.map((row) => total("vanity", row.length, row.width, { variant: row.variant }))
    expect(small.lines.find((line) => line.id === "vanity")?.name).toBe("36 in stock vanity")
    expect(small.lines.find((line) => line.id === "vanity")?.unitPrice).toBe(280)
    expect(mid.lines.find((line) => line.id === "vanity")?.name).toBe("48 in semi-custom vanity")
    expect(mid.lines.find((line) => line.id === "vanity")?.unitPrice).toBe(720)
    expect(large.lines.find((line) => line.id === "vanity")?.billedQuantity).toBe(2)
  })

  it("keeps the 36 in vanity at 36 in on every tier, and the plain single vanity on the tier's size", () => {
    for (const tier of TIERS) {
      expect(total("vanity", 5, 8, { variant: "single-36", tier }).lines.find((line) => line.id === "vanity")?.unitPrice).toBe(280)
    }
    expect(total("vanity", 8, 8, { variant: "single", tier: "premium" }).lines.find((line) => line.id === "vanity")?.unitPrice).toBe(1900)
  })
})

describe("counters, cabinets and backsplash keep rising with the room", () => {
  for (const type of ["counters", "cabinets", "backsplash"] as ProjectType[]) {
    it(`${type} totals do not flatten at 36 ft of run`, () => {
      // Width 10: the derived run is 42% of the perimeter, so 36 ft was reached at a 33 ft length.
      const at = (length: number) => total(type, length, 10).materialTotal
      expect(at(40)).toBeGreaterThan(at(33))
      expect(at(60)).toBeGreaterThan(at(40))
      let previous = 0
      for (const length of sweep(10, 80, 2)) {
        const value = at(length)
        expect(value).toBeGreaterThanOrEqual(previous)
        previous = value
      }
    })
  }

  it("still caps the derived run at the 80 ft the run field allows", () => {
    expect(MAX_DERIVED_RUN_FT).toBe(80)
    expect(total("counters", 120, 10).materialTotal).toBe(total("counters", 160, 10).materialTotal)
  })
})

describe("typical rows", () => {
  it("sorts the retaining wall rows from smallest to largest", () => {
    const retaining = projectList.find((project) => project.type === "retaining")!
    const lengths = retaining.typical.map((row) => row.length)
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b))
    const faces = retaining.typical.map((row) => row.length * row.width)
    expect(faces).toEqual([...faces].sort((a, b) => a - b))
  })

  it("only gives the middle row a variant that is the project default, so the card and guide figures stay the same estimate", () => {
    for (const project of projectList) {
      const middle = project.typical[Math.min(1, project.typical.length - 1)]
      if (middle.variant) expect(middle.variant).toBe(defaultVariant(project.type))
      expect(computeEstimate(startInput({ type: project.type })).materialTotal).toBeGreaterThan(0)
    }
  })

  it("keeps each project's typical rows rising from the smallest to the largest at mid-range", () => {
    for (const project of projectList) {
      const prices = project.typical.map((row) =>
        total(project.type, row.length, row.width, { variant: row.variant, heightFt: project.heightFromWidth ? row.width : undefined }).materialTotal,
      )
      expect(prices, project.type).toEqual([...prices].sort((a, b) => a - b))
    }
  })
})
