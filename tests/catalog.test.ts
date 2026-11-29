import { describe, expect, it } from "vitest"
import { samples } from "@/data/samples"
import { buildNarrative, buildSlug } from "@/lib/content"
import { computeEstimate, createInput } from "@/lib/estimate"
import { relatedSlugs } from "@/lib/related"
import type { ProjectType, Tier } from "@/lib/types"

function words(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length
}

function skeleton(value: string): string {
  return value.replace(/\d[\d,.]*/g, "#").replace(/\s+/g, " ").trim()
}

describe("sample catalog", () => {
  const built = samples.map((sample) => {
    const input = createInput(sample.projectType, {
      tier: sample.tier,
      lengthFt: sample.lengthFt,
      widthFt: sample.widthFt,
      heightFt: sample.heightFt,
      city: sample.city,
      state: sample.state,
      regionId: sample.regionId,
      zip: sample.zip,
      floorMaterial: sample.floorMaterial,
      fixtureSet: sample.fixtureSet,
      includeIsland: sample.includeIsland,
      includeRailing: sample.includeRailing,
      pitchRise: sample.pitchRise,
      includeEgress: sample.includeEgress,
      tearOff: sample.tearOff,
      variant: sample.variant,
      includeCeiling: sample.includeCeiling,
      useSketch: true,
    })
    const estimate = computeEstimate(input)
    return { sample, input, estimate, slug: buildSlug(input, estimate.floorArea, sample.shortId), narrative: buildNarrative(input, estimate, sample.shortId) }
  })

  it("publishes 100 indexable projects with unique slugs and 600-word pages", () => {
    expect(built).toHaveLength(100)
    expect(new Set(built.map((item) => item.sample.shortId)).size).toBe(100)
    expect(new Set(built.map((item) => item.slug)).size).toBe(100)
    const thin = built.filter((item) => !item.estimate.indexable || words(item.narrative) < 600)
    expect(thin.map((item) => `${item.sample.shortId} ${item.estimate.noindexReason} ${words(item.narrative)}`)).toEqual([])
    expect(new Set(built.map((item) => skeleton(item.narrative))).size).toBe(100)
  })

  it("keeps the original kitchen slug stable", () => {
    const austin = built.find((item) => item.sample.shortId === "b3n8q")
    expect(austin?.slug).toBe("kitchen-remodel-168-sq-ft-mid-range-austin-tx-b3n8q")
  })

  it("links every project from several others, with no self links", () => {
    const items = built.map((item) => ({
      slug: item.slug,
      projectType: item.sample.projectType as ProjectType,
      tier: item.sample.tier as Tier,
      regionId: item.sample.regionId,
      state: item.sample.state,
      city: item.sample.city,
    }))
    const lists = relatedSlugs(items)
    const incoming = new Map(items.map((item) => [item.slug, 0]))
    for (const [slug, list] of lists) {
      expect(list).toHaveLength(8)
      expect(list).not.toContain(slug)
      expect(new Set(list).size).toBe(list.length)
      for (const target of list) incoming.set(target, (incoming.get(target) ?? 0) + 1)
    }
    const orphans = [...incoming.entries()].filter(([, count]) => count < 3).map(([slug]) => slug)
    expect(orphans).toEqual([])
    const fence = items.find((item) => item.slug.includes("wood-fence"))
    expect(fence).toBeTruthy()
    const fenceLinks = lists.get(fence!.slug)!.map((slug) => items.find((item) => item.slug === slug)!.projectType)
    expect(fenceLinks.slice(0, 4).every((type) => type === "fence")).toBe(true)
    expect(fenceLinks.some((type) => type !== "fence")).toBe(true)
  })
})
