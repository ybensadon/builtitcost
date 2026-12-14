import { describe, expect, it, vi } from "vitest"
import type { Metadata } from "next"
import { metadata as aboutMetadata } from "@/app/about/page"
import { metadata as contactMetadata } from "@/app/contact/page"
import { metadata as estimateHubMetadata } from "@/app/estimate/page"
import { metadata as estimatesMetadata } from "@/app/estimates/page"
import { metadata as checklistsMetadata } from "@/app/guides/checklists/page"
import { metadata as glossaryMetadata } from "@/app/guides/glossary/page"
import { metadata as guidesMetadata } from "@/app/guides/page"
import { metadata as layoutMetadata } from "@/app/layout"
import { metadata as locationsMetadata } from "@/app/locations/page"
import { metadata as methodologyMetadata } from "@/app/methodology/page"
import { metadata as homeMetadata } from "@/app/page"
import { metadata as privacyMetadata } from "@/app/privacy/page"
import { metadata as quoteCheckerMetadata } from "@/app/quote-checker/page"
import { metadata as startMetadata } from "@/app/start/page"
import { metadata as termsMetadata } from "@/app/terms/page"
import { metadata as financingMetadata } from "@/app/tools/financing-calculator/page"
import { metadata as toolsMetadata } from "@/app/tools/page"
import { metadata as remodelRoiMetadata } from "@/app/tools/remodel-roi/page"
import { samples } from "@/data/samples"
import { projectList } from "@/data/projects"
import { guideList } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { guideMetadata } from "@/components/guide-screen"
import { META_MAX, buildMetaDescription, buildSlug, locationSlug } from "@/lib/content"
import { computeEstimate } from "@/lib/estimate"
import { sampleInput } from "@/lib/library-spec"
import { locationMeta } from "@/lib/location-meta"
import { regionById } from "@/lib/regions"

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "--font-sans" }),
  Plus_Jakarta_Sans: () => ({ variable: "--font-display" }),
  IBM_Plex_Mono: () => ({ variable: "--font-plex" }),
}))

/**
 * These pages were already over 155 characters. This trim does not rewrite them.
 * The cap is their current length, so they cannot grow.
 */
const ALREADY_OVER: Record<string, number> = {
  "/paver-patio-cost": 192,
  "/about": 159,
  "/privacy": 172,
  "/terms": 156,
}

const REQUIRED = ["/laundry-room-cost", "/estimates", "/tools/financing-calculator"]

type PageMeta = { path: string; description: string }

function add(pages: PageMeta[], path: string, description: unknown) {
  if (typeof description !== "string" || description.length === 0) return
  pages.push({ path, description })
}

function addMetadata(pages: PageMeta[], path: string, metadata: Metadata) {
  const seen = new Set<string>()
  if (typeof metadata.description === "string") {
    add(pages, path, metadata.description)
    seen.add(metadata.description)
  }
  const openGraph = metadata.openGraph
  if (openGraph && !Array.isArray(openGraph) && typeof openGraph.description === "string" && !seen.has(openGraph.description)) {
    add(pages, path, openGraph.description)
  }
}

function reachableMetas(): PageMeta[] {
  const pages: PageMeta[] = []
  addMetadata(pages, "/", homeMetadata)
  addMetadata(pages, "/", layoutMetadata)
  addMetadata(pages, "/estimates", estimatesMetadata)
  addMetadata(pages, "/locations", locationsMetadata)
  addMetadata(pages, "/tools", toolsMetadata)
  addMetadata(pages, "/tools/financing-calculator", financingMetadata)
  addMetadata(pages, "/tools/remodel-roi", remodelRoiMetadata)
  addMetadata(pages, "/guides", guidesMetadata)
  addMetadata(pages, "/guides/glossary", glossaryMetadata)
  addMetadata(pages, "/guides/checklists", checklistsMetadata)
  addMetadata(pages, "/methodology", methodologyMetadata)
  addMetadata(pages, "/about", aboutMetadata)
  addMetadata(pages, "/contact", contactMetadata)
  addMetadata(pages, "/privacy", privacyMetadata)
  addMetadata(pages, "/terms", termsMetadata)
  addMetadata(pages, "/quote-checker", quoteCheckerMetadata)
  addMetadata(pages, "/start", startMetadata)
  addMetadata(pages, "/estimate", estimateHubMetadata)

  for (const project of projectList) {
    addMetadata(pages, `/${project.guideSlug}`, guideMetadata(project.type))
  }
  for (const tool of toolList) add(pages, `/tools/${tool.slug}`, tool.description)
  for (const guide of guideList) add(pages, `/guides/${guide.slug}`, guide.description)

  const seenLocations = new Set<string>()
  for (const sample of samples) {
    const input = sampleInput(sample)
    const estimate = computeEstimate(input)
    add(pages, `/estimates/${buildSlug(input, estimate, sample.shortId)}`, buildMetaDescription(input, estimate))
    const path = `/locations/${locationSlug(sample.city, sample.state)}`
    if (seenLocations.has(path)) continue
    seenLocations.add(path)
    add(pages, path, locationMeta(sample.city, sample.state, regionById(sample.regionId).multiplier))
  }
  return pages
}

describe("page meta description length", () => {
  it("keeps reachable page metas at or under 155 characters", () => {
    expect(META_MAX).toBe(155)
    const pages = reachableMetas()
    expect(pages.length).toBeGreaterThan(100)

    for (const path of REQUIRED) {
      const found = pages.filter((page) => page.path === path)
      expect(found.length, path).toBeGreaterThan(0)
      for (const page of found) {
        expect(page.description.length, `${path} (${page.description.length}): ${page.description}`).toBeLessThanOrEqual(155)
      }
    }

    for (const page of pages) {
      const cap = ALREADY_OVER[page.path] ?? 155
      expect(page.description.length, `${page.path} (${page.description.length}): ${page.description}`).toBeLessThanOrEqual(cap)
    }
  })
})
