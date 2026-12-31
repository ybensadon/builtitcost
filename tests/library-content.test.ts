import fs from "fs"
import path from "path"
import { describe, expect, it } from "vitest"
import legacy from "@/data/legacy-slugs.json"
import redirects from "@/data/slug-redirects.json"
import { LIBRARY_CREATED_AT, samples } from "@/data/samples"
import { buildMetaDescription, buildSlug, buildTitle } from "@/lib/content"
import { computeEstimate, createInput } from "@/lib/estimate"
import { formatUnitPrice, lowerName } from "@/lib/format"
import { sampleInput } from "@/lib/library-spec"
import { locationMeta } from "@/lib/location-meta"
import { ipInList } from "@/lib/request-identity"
import { regions } from "@/lib/regions"
import { buyPackages, singularize } from "@/lib/waste-copy"

const built = samples.map((sample) => {
  const input = sampleInput(sample)
  const estimate = computeEstimate(input)
  return { sample, input, estimate, slug: buildSlug(input, estimate, sample.shortId), title: buildTitle(input, estimate), meta: buildMetaDescription(input, estimate) }
})

describe("library titles and descriptions", () => {
  it("keeps every title within 60 characters and never says sample", () => {
    for (const item of built) {
      expect(item.title.length, item.title).toBeLessThanOrEqual(60)
      expect(item.title.toLowerCase()).not.toContain("sample")
      expect(item.title.toLowerCase()).not.toContain("proposed")
    }
  })

  it("keeps every meta description between 140 and 155 characters with no trailing ellipsis", () => {
    for (const item of built) {
      expect(item.meta.length, item.meta).toBeGreaterThanOrEqual(140)
      expect(item.meta.length, item.meta).toBeLessThanOrEqual(155)
      expect(item.meta.endsWith("...")).toBe(false)
      expect(item.meta.endsWith("…")).toBe(false)
    }
  })

  it("has unique titles and slugs", () => {
    expect(new Set(built.map((item) => item.title)).size).toBe(100)
    expect(new Set(built.map((item) => item.slug)).size).toBe(100)
  })

  it("gives the library a real date and no 'published by' wording", () => {
    expect(new Date(LIBRARY_CREATED_AT).getTime()).toBeGreaterThanOrEqual(new Date("2026-11-22").getTime())
    for (const sample of samples) expect(sample.createdAt).toBe(LIBRARY_CREATED_AT)
  })

  it("builds a location meta description inside 140 to 155 characters", () => {
    for (const [city, state, factor] of [["Austin", "TX", 0.92], ["San Francisco", "CA", 1.34], ["Boise", "ID", 1], ["Winston-Salem", "NC", 0.9]] as const) {
      const text = locationMeta(city, state, factor)
      expect(text.length, text).toBeGreaterThanOrEqual(140)
      expect(text.length, text).toBeLessThanOrEqual(155)
    }
  })
})

describe("slug redirects", () => {
  const current = new Map(built.map((item) => [item.sample.shortId, item.slug]))
  const legacyById = legacy as Record<string, string>

  it("redirects exactly the slugs that changed, to the current slug", () => {
    const expected = built
      .filter((item) => legacyById[item.sample.shortId] !== item.slug)
      .map((item) => ({ source: `/estimates/${legacyById[item.sample.shortId]}`, destination: `/estimates/${item.slug}` }))
    expect(redirects).toEqual(expect.arrayContaining(expected))
    expect(redirects).toHaveLength(expected.length)
  })

  it("never chains, loops, or points at a missing page", () => {
    const sources = new Set(redirects.map((entry) => entry.source))
    const slugs = new Set(current.values())
    for (const entry of redirects) {
      expect(sources.has(entry.destination), entry.destination).toBe(false)
      expect(slugs.has(entry.destination.replace("/estimates/", "")), entry.destination).toBe(true)
      expect(entry.source).not.toBe(entry.destination)
    }
  })
})

describe("copy fixes", () => {
  it("caps premium quartz unit prices in every region", () => {
    for (const region of regions) {
      for (const type of ["counters", "kitchen"] as const) {
        const input = createInput(type, { tier: "premium", lengthFt: 12, widthFt: 14, regionId: region.id, city: "Test City", state: "TX" })
        const estimate = computeEstimate(input)
        for (const line of estimate.lines.filter((item) => /quartz/i.test(item.name))) {
          expect(line.unitPrice, `${region.id} ${type} ${line.name}`).toBeLessThanOrEqual(200)
        }
      }
    }
  })

  it("uses the cited HomeGuide privacy-fence labor band of $15 to $20 per linear foot", () => {
    const estimate = computeEstimate(createInput("fence", { tier: "midrange", lengthFt: 100, widthFt: 6, city: "Boise", state: "ID" }))
    expect(estimate.laborLow / 100).toBe(15)
    expect(estimate.laborHigh / 100).toBe(20)
    expect(estimate.laborSource?.publisher).toBe("HomeGuide")
  })

  it("uses the cited HomeGuide labor bands for slabs and paver patios", () => {
    const slab = computeEstimate(createInput("concrete", { tier: "midrange", lengthFt: 12, widthFt: 12, variant: "slab-4", regionId: "national" }))
    expect(slab.laborLow / 144).toBe(3)
    expect(slab.laborHigh / 144).toBe(5)
    expect(slab.laborSource?.publisher).toBe("HomeGuide")
    const patio = computeEstimate(createInput("patio", { tier: "midrange", lengthFt: 12, widthFt: 16, regionId: "national" }))
    expect(patio.laborLow / 192).toBe(6)
    expect(patio.laborHigh / 192).toBe(10)
    expect(patio.laborSource?.publisher).toBe("HomeGuide")
  })

  it("keeps the tighter planning labor band for painting, drywall, siding, windows, driveway, and flooring", () => {
    const painting = computeEstimate(createInput("painting", { tier: "midrange", regionId: "national" }))
    const drywall = computeEstimate(createInput("drywall", { tier: "midrange", regionId: "national" }))
    const siding = computeEstimate(createInput("siding", { tier: "midrange", regionId: "national" }))
    const windows = computeEstimate(createInput("windows", { tier: "midrange", regionId: "national" }))
    const driveway = computeEstimate(createInput("driveway", { tier: "midrange", regionId: "national" }))
    const flooring = computeEstimate(createInput("flooring", { tier: "midrange", regionId: "national" }))
    for (const estimate of [painting, drywall, siding, windows, driveway, flooring]) {
      expect(estimate.laborSource).toBeNull()
    }
  })

  it("singularizes package nouns", () => {
    expect(singularize("sets")).toBe("set")
    expect(buyPackages(1, "sets")).toBe("1 set")
    expect(buyPackages(3, "sets")).toBe("3 sets")
  })

  it("lowercases names but keeps acronyms and No.", () => {
    expect(lowerName("PT 2x4 Lumber")).toBe("PT 2x4 lumber")
    expect(lowerName("Anchor No. 8 screws")).toContain("No. 8")
  })

  it("shows small unit prices to the cent and rounds large ones", () => {
    expect(formatUnitPrice(0.5)).toBe("$0.50")
    expect(formatUnitPrice(12.34)).toBe("$12.50")
    expect(formatUnitPrice(124.6)).toBe("$125")
  })

  it("matches exact addresses and IPv4 ranges only", () => {
    expect(ipInList("203.0.113.9", "203.0.113.9")).toBe(true)
    expect(ipInList("203.0.113.9", "203.0.113.0/24")).toBe(true)
    expect(ipInList("203.0.114.9", "203.0.113.0/24")).toBe(false)
    expect(ipInList("203.0.113.9", undefined)).toBe(false)
    expect(ipInList("203.0.113.9", "not-an-ip, 203.0.113.0/99")).toBe(false)
  })

  it("keeps the home page's featured estimates on slugs that exist", () => {
    const home = fs.readFileSync(path.join(process.cwd(), "app/page.tsx"), "utf8")
    const literals = [...home.matchAll(/"([a-z0-9-]+-[a-z0-9]{5})"/g)].map((match) => match[1]).filter((slug) => /\d+-/.test(slug))
    expect(literals.length).toBeGreaterThan(0)
    const slugs = new Set(built.map((item) => item.slug))
    for (const slug of literals) expect(slugs.has(slug), slug).toBe(true)
  })
})
