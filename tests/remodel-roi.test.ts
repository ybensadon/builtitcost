import { describe, expect, it } from "vitest"
import { CVV_REGIONS, CVV_SOURCE, cvvProjects } from "@/data/cost-vs-value-2025"
import { NAR_SOURCE, narRecovery } from "@/data/nar-remodeling-2025"
import { PROJECT_TYPES } from "@/lib/types"
import { formatRoiPercent, illustratedResale, roiPlacement } from "@/lib/remodel-roi"

describe("2025 Cost vs. Value figures", () => {
  it("cites the report year and keeps every published percent next to its dollars", () => {
    expect(CVV_SOURCE.publicationYear).toBe(2025)
    expect(CVV_SOURCE.url).toMatch(/^https:\/\/www\.jlconline\.com\//)
    expect(cvvProjects.length).toBe(28)
    const ids = new Set<string>()
    for (const project of cvvProjects) {
      expect(ids.has(project.id)).toBe(false)
      ids.add(project.id)
      expect(project.regions).toHaveLength(CVV_REGIONS.length)
      const triples = [project.national, ...project.regions]
      for (const [job, resale, percent] of triples) {
        expect(job).toBeGreaterThan(0)
        expect(resale).toBeGreaterThan(0)
        expect(percent).toBeGreaterThan(0)
        const calculated = (resale / job) * 100
        expect(Math.abs(calculated - percent)).toBeLessThanOrEqual(0.55)
      }
    }
  })

  it("keeps the national and Pacific anchors used on project pages", () => {
    const garage = cvvProjects.find((project) => project.id === "garage-door")
    const deck = cvvProjects.find((project) => project.id === "deck-wood")
    expect(garage?.national).toEqual([4672, 12507, 267.7])
    expect(garage?.regions[0]).toEqual([4317, 15081, 349.3])
    expect(deck?.national).toEqual([18263, 17323, 94.9])
    expect(deck?.regions[8]).toEqual([18405, 18874, 102.5])
    expect(formatRoiPercent(94.9)).toBe("94.9%")
    expect(formatRoiPercent(80)).toBe("80%")
    expect(illustratedResale(10_000, 94.9)).toBe(9490)
  })
})

describe("project mapping", () => {
  it("gives every project type either a cited figure or an explicit note", () => {
    for (const type of PROJECT_TYPES) {
      const placement = roiPlacement(type, "midrange", "", "national")
      if (placement.kind === "none") {
        expect(placement.note.length).toBeGreaterThan(40)
        expect(placement.note).not.toMatch(/\d+%/)
      } else if (placement.kind === "cvv") {
        expect(placement.national.costRecoupedPercent).toBeGreaterThan(0)
        expect(placement.why.length).toBeGreaterThan(40)
      } else {
        expect(placement.nar.costRecoveredPercent).toBeGreaterThan(0)
      }
    }
  })

  it("maps materials to the report category they actually match", () => {
    expect(roiPlacement("kitchen", "premium", "", "national").kind === "cvv" && roiPlacement("kitchen", "premium", "", "national")).toMatchObject({
      kind: "cvv",
      project: { id: "kitchen-major-mid" },
    })
    expect(roiPlacement("deck", "budget", "", "southeast")).toMatchObject({ project: { id: "deck-wood" }, region: null })
    expect(roiPlacement("deck", "midrange", "", "pacific")).toMatchObject({
      project: { id: "deck-composite" },
      region: { id: "pacific" },
    })
    expect(roiPlacement("siding", "premium", "vinyl", "mountain")).toMatchObject({
      project: { id: "siding-fiber" },
      region: { id: "mountain" },
    })
    expect(roiPlacement("siding", "midrange", "vinyl", "midwest")).toMatchObject({
      project: { id: "siding-vinyl" },
      region: null,
    })
    expect(roiPlacement("windows", "midrange", "dh", "national")).toMatchObject({ project: { id: "windows-vinyl" } })
    expect(roiPlacement("windows", "premium", "dh", "national")).toMatchObject({ project: { id: "windows-wood" } })
    expect(roiPlacement("windows", "midrange", "slider", "pacific").kind).toBe("none")
    expect(roiPlacement("fence", "midrange", "pt-privacy", "pacific").kind).toBe("none")
    expect(roiPlacement("concrete", "midrange", "slab-4", "national").kind).toBe("none")
    expect(roiPlacement("decking", "midrange", "composite", "national").kind).toBe("none")
    expect(roiPlacement("closet", "midrange", "reach-in", "national")).toMatchObject({
      kind: "nar",
      nar: { id: "closet", costRecoveredPercent: 83 },
    })
  })

  it("keeps NAR as a separate survey with percents only", () => {
    expect(NAR_SOURCE.publicationYear).toBe(2025)
    expect(narRecovery.map((row) => row.costRecoveredPercent)).toEqual([100, 83, 80, 74, 71, 71, 67, 60, 60, 56, 54, 50])
    const closet = narRecovery.find((row) => row.id === "closet")
    expect(closet && "jobCost" in closet).toBe(false)
  })
})
