import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { laundryBlocks } from "@/data/hub-published"
import {
  estimateIsSearchIndexed,
  isNoindexEstimateSlug,
  NOINDEX_ESTIMATE_SLUGS,
  sitemapEstimateSlugs,
} from "@/data/noindex-estimate-slugs"
import { cityCostAnchor, projectLinkLabel, projectList, projectMeta } from "@/data/projects"
import { guideList } from "@/data/resources"
import { toolPageLinks } from "@/data/resources/tool-nav"
import { getTool, toolList } from "@/data/resources/tools"
import { samples } from "@/data/samples"
import { NAV_LINKS } from "@/components/site-nav"
import { parseRichText } from "@/components/resources/rich-text"
import { buildSlug, locationSlug } from "@/lib/content"
import { computeEstimate } from "@/lib/estimate"
import { isIndexedLocation } from "@/lib/location-index"
import { sampleInput } from "@/lib/library-spec"

const TITLE_SUFFIX = " · BuildItCost"
const PRIOR_SITEMAP_URLS = 210

const read = (path: string) => readFileSync(path, "utf8")

function libraryRows() {
  return samples.map((sample) => {
    const input = sampleInput(sample)
    const estimate = computeEstimate(input)
    return {
      slug: buildSlug(input, estimate, sample.shortId),
      indexable: estimate.indexable,
      locationSlug: locationSlug(input.city, input.state),
    }
  })
}

/** Mirrors the staticPages array in app/sitemap.ts. */
function staticSitemapPaths(): string[] {
  const src = read("app/sitemap.ts")
  const block = src.slice(src.indexOf("const staticPages"), src.indexOf("let estimates"))
  return [...block.matchAll(/path: "([^"]*)"/g)].map((match) => match[1])
}

describe("noindex estimate slugs", () => {
  const rows = libraryRows()
  const indexable = rows.filter((row) => row.indexable)

  it("lists 38 unique library slugs and no other public estimate", () => {
    expect(new Set(NOINDEX_ESTIMATE_SLUGS).size).toBe(38)
    expect(NOINDEX_ESTIMATE_SLUGS).toHaveLength(38)
    const known = new Set(indexable.map((row) => row.slug))
    for (const slug of NOINDEX_ESTIMATE_SLUGS) expect(known.has(slug), slug).toBe(true)
    expect(indexable.filter((row) => isNoindexEstimateSlug(row.slug))).toHaveLength(38)
  })

  it("marks those pages noindex,follow while a public indexed sibling stays indexable", () => {
    for (const slug of NOINDEX_ESTIMATE_SLUGS) {
      expect(estimateIsSearchIndexed({ slug, visibility: "public", indexable: true })).toBe(false)
    }
    const kept = indexable.find((row) => row.slug === "deck-boards-224-sq-ft-mid-range-virginia-beach-va-e1k04")
    expect(kept).toBeTruthy()
    expect(estimateIsSearchIndexed({ slug: kept!.slug, visibility: "public", indexable: true })).toBe(true)
    expect(estimateIsSearchIndexed({ slug: kept!.slug, visibility: "private", indexable: true })).toBe(false)
    expect(estimateIsSearchIndexed({ slug: kept!.slug, visibility: "public", indexable: false })).toBe(false)
  })

  it("drops exactly those 38 from the sitemap and leaves 172 URLs", () => {
    const counts = new Map<string, number>()
    for (const row of indexable) {
      if (!row.locationSlug) continue
      counts.set(row.locationSlug, (counts.get(row.locationSlug) ?? 0) + 1)
    }
    const locations = [...counts.entries()].filter(([slug, count]) => isIndexedLocation({ slug, count })).length
    const shared = staticSitemapPaths().length + toolList.length + guideList.length + projectList.length + locations
    const before = shared + indexable.length
    const afterEstimates = sitemapEstimateSlugs(indexable)
    const after = shared + afterEstimates.length
    expect(before).toBe(PRIOR_SITEMAP_URLS)
    expect(indexable.length - afterEstimates.length).toBe(NOINDEX_ESTIMATE_SLUGS.length)
    expect(after).toBe(PRIOR_SITEMAP_URLS - NOINDEX_ESTIMATE_SLUGS.length)
    expect(after).toBe(172)
    expect(read("lib/estimates-store.ts")).toContain("sitemapEstimateSlugs")
    expect(read("app/estimates/[slug]/page.tsx")).toContain("estimateIsSearchIndexed")
    expect(read("app/estimates/[slug]/page.tsx")).toContain("listPublishedEstimates")
    const crawl = read("scripts/check-inbound-links.py")
    expect(crawl).toContain("NOINDEX_ESTIMATE_SLUGS")
    expect(crawl).toContain("noindex,follow")
  })
})

describe("header, CTA, and estimator breadcrumb", () => {
  it("points them at /estimates and keeps the CTA label", () => {
    expect(NAV_LINKS.find((link) => link.label === "Cost estimates")).toEqual({
      href: "/estimates",
      label: "Cost estimates",
      match: ["/estimates"],
    })
    const nav = read("components/site-nav.tsx")
    const crumb = read("components/estimator/estimator-page.tsx")
    expect(nav).not.toMatch(/href=["']\/estimate["']/)
    expect(crumb).not.toMatch(/href=["']\/estimate["']/)
    expect(nav).toContain("Estimate a project")
    expect((nav.match(/href="\/estimates"/g) ?? []).length).toBeGreaterThanOrEqual(2)
  })
})

describe("financing calculator heading", () => {
  it("renames the H1 and breadcrumb label and leaves the title and compact H2", () => {
    const page = read("app/tools/financing-calculator/page.tsx")
    expect(page).toContain('const title = "Home improvement and construction loan calculator"')
    expect(page).toContain('const heading = "Loan calculator for home projects"')
    expect(page).toContain("<h1 className=\"text-4xl\">{heading}</h1>")
    expect(page).toContain("toolCrumbs(heading)")
    expect(read("components/financing-calculator.tsx")).toContain('<h2 className="text-2xl">Financing calculator</h2>')
  })
})

describe("remodel wording", () => {
  const titled = (title: string) => `${title}${TITLE_SUFFIX}`

  it("keeps changed titles at or under 60 and metas at or under 155", () => {
    expect(TITLE_SUFFIX).toHaveLength(14)
    const bathroom = projectMeta("bathroom")
    const kitchen = projectMeta("kitchen")
    const basement = projectMeta("basement")
    const laundry = projectMeta("laundry")

    expect(bathroom.guideTitle).toBe("Bathroom remodel cost: materials list")
    expect(bathroom.guideTitle).toHaveLength(37)
    expect(titled(bathroom.guideTitle)).toHaveLength(51)
    expect(bathroom.guideDescription).toBe(
      "Bathroom remodel cost starts with a materials list: floor and wet-wall tile, cement board, a vanity and fixtures. Labor is shown separately.",
    )
    expect(bathroom.guideDescription).toHaveLength(140)

    expect(kitchen.guideTitle).toBe("Kitchen remodel cost by size and tier (2026)")
    expect(kitchen.guideTitle).toHaveLength(44)
    expect(titled(kitchen.guideTitle)).toHaveLength(58)
    expect(kitchen.seoTitle).toBeUndefined()

    expect(basement.guideTitle).toBe("Basement finishing and remodel cost")
    expect(basement.guideTitle).toHaveLength(35)
    expect(titled(basement.guideTitle)).toHaveLength(49)
    expect(basement.guideDescription).toBe(
      "Basement finishing and remodel cost: studs, insulation, drywall, flooring, paint and a rough electrical device count. Labor is shown separately.",
    )
    expect(basement.guideDescription).toHaveLength(144)
    expect(basement.lede).toContain("People also search for this as basement remodel cost; it is the same job as finishing a basement.")

    expect(laundry.seoTitle).toBe("Laundry room renovation and remodel cost")
    expect(laundry.guideTitle).toBe("Laundry room renovation and remodel cost")
    expect(laundry.seoTitle).toHaveLength(40)
    expect(titled(laundry.seoTitle!)).toHaveLength(54)
    expect(laundry.guideDescription).toContain("A laundry room remodel runs $1,500–$5,000")
    expect(laundry.guideDescription.length, laundry.guideSlug).toBeLessThanOrEqual(155)

    for (const project of [bathroom, kitchen, basement]) {
      const title = project.seoTitle ?? project.guideTitle
      expect(titled(title).length, title).toBeLessThanOrEqual(60)
      expect(project.guideDescription.length, project.guideSlug).toBeLessThanOrEqual(155)
    }
    expect(titled(laundry.seoTitle!).length).toBeLessThanOrEqual(60)
  })

  it("uses the remodel anchors and leaves laundry and other city labels", () => {
    expect(cityCostAnchor("kitchen")).toBe("Kitchen remodel cost")
    expect(cityCostAnchor("bathroom")).toBe("Bathroom remodel cost")
    expect(cityCostAnchor("basement")).toBe("Basement finishing and remodel cost")
    expect(cityCostAnchor("gutters")).toBe("Gutters cost")
    expect(cityCostAnchor("backsplash")).toBe("Backsplash cost")
    expect(cityCostAnchor("drywall")).toBe("Drywall cost")
    expect(cityCostAnchor("fence")).toBe("Fence cost")
    expect(cityCostAnchor("counters")).toBe("Countertops cost")
    expect(cityCostAnchor("concrete")).toBe("Concrete cost")
    expect(cityCostAnchor("deck")).toBe("Deck cost")
    expect(cityCostAnchor("roofing")).toBe("Roofing cost")
    expect(cityCostAnchor("vanity")).toBe("Vanity cost")
    expect(cityCostAnchor("flooring")).toBe("Flooring cost")
    expect(cityCostAnchor("laundry")).toBe("Laundry cost")
    expect(cityCostAnchor("decking")).toBe("Deck boards cost")

    expect(projectLinkLabel(projectMeta("bathroom"))).toBe("Bathroom remodel cost")
    expect(projectLinkLabel(projectMeta("kitchen"))).toBe("Kitchen remodel cost by size and tier")
    expect(projectLinkLabel(projectMeta("basement"))).toBe("Basement finishing and remodel cost")
    expect(projectLinkLabel(projectMeta("laundry"))).toBe("Laundry room renovation cost")

    const hubLabel = (token: string) => parseRichText(token).find((part) => part.kind === "link")
    expect(hubLabel("[[hub:bathroom-remodel-cost]]")).toMatchObject({
      href: "/bathroom-remodel-cost",
      label: "Bathroom remodel cost",
    })
    expect(hubLabel("[[hub:kitchen-remodel-cost]]")).toMatchObject({ label: "Kitchen remodel cost by size and tier" })
    expect(hubLabel("[[hub:basement-finishing-cost]]")).toMatchObject({ label: "Basement finishing and remodel cost" })
    expect(hubLabel("[[hub:laundry-room-cost]]")).toMatchObject({ label: "Laundry room renovation cost" })

    const paint = getTool("paint-calculator")
    expect(paint).toBeTruthy()
    const labels = new Map(toolPageLinks(paint!).map((link) => [link.href, link.label]))
    expect(labels.get("/bathroom-remodel-cost")).toBe("Bathroom remodel cost")
    expect(labels.get("/kitchen-remodel-cost")).toBe("Kitchen remodel cost by size and tier")
    expect(labels.get("/basement-finishing-cost")).toBe("Basement finishing and remodel cost")
    expect(labels.get("/laundry-room-cost")).toBe("Laundry room renovation cost")
  })

  it("renames the estimates H1 and leaves the skipped pages and laundry H2s", () => {
    const estimates = read("app/estimates/page.tsx")
    expect(estimates).toContain('title: "Remodel estimate library"')
    expect(estimates).toContain(">Remodel estimate library</h1>")
    expect(estimates).not.toContain(">Estimate library</h1>")

    expect(projectMeta("office").guideTitle).toBe("Home office material cost")
    expect(projectMeta("closet").guideTitle).toBe("Closet system material cost")
    expect(projectMeta("retaining").seoTitle).toBe("Retaining wall cost per square foot and per foot")
    expect(projectMeta("patio").guideTitle).toBe("Paver patio cost per square foot")
    expect(projectMeta("roofing").guideTitle).toBe("Roofing material cost")
    expect(projectMeta("addition").guideTitle).toBe("Room addition material cost")
    expect(projectMeta("flooring").guideTitle).toBe("Flooring material cost")
    expect(projectMeta("painting").guideTitle).toBe("Interior painting material cost")
    expect(projectMeta("drywall").guideTitle).toBe("Drywall material cost")

    const headings = laundryBlocks.flatMap((block) => (block.type === "h2" ? [block.text] : []))
    expect(headings).toEqual(expect.arrayContaining(["Laundry room renovation cost by scope", "Laundry room renovation cost by size"]))
  })
})
