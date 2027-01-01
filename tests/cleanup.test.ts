import { existsSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { ESTIMATOR_PAGE_PATHS, NAV_LINKS, showHeaderCta } from "@/components/site-nav"
import { projectList } from "@/data/projects"
import { hubUnitLabel, TOOL_JOB_PAGE } from "@/lib/estimate-hub"
import { planningPlaces } from "@/lib/planning"
import { metadata as hubMetadata } from "@/app/estimate/page"

const read = (path: string) => readFileSync(path, "utf8")

describe("CLEANUP 2: header nav", () => {
  it("has four plain items and no Sample estimates or Projects item", () => {
    expect(NAV_LINKS.map((link) => link.label)).toEqual(["Projects", "Options", "Quotes", "Guides"])
    expect(NAV_LINKS.find((link) => link.label === "Projects")?.href).toBe("/estimate")
  })
  it("shows one CTA, including on estimator cost pages", () => {
    expect(showHeaderCta("/")).toBe(true)
    expect(showHeaderCta("/guides")).toBe(true)
    expect(showHeaderCta("/roofing-cost")).toBe(true)
    expect(showHeaderCta("/flooring-cost")).toBe(true)
    expect(showHeaderCta("/interior-painting-cost")).toBe(true)
    for (const path of ESTIMATOR_PAGE_PATHS) expect(showHeaderCta(path)).toBe(false)
    const nav = read("components/site-nav.tsx")
    expect(nav).toContain("See options")
    expect(nav).not.toContain("Start a project")
    expect(nav).not.toContain('href="/start"')
  })
})

describe("CLEANUP 3-5: home hero", () => {
  const home = read("app/page.tsx")
  it("uses one job picker and no /start links or Start a project band", () => {
    expect(home).toContain("<QuickStart />")
    expect(home).not.toContain('href="/start"')
    expect(home).not.toContain("startHref")
    expect(home).not.toContain("Start a project")
  })
  it("de-duplicates the city list", () => {
    const labels = planningPlaces().map((place) => place.label)
    expect(new Set(labels).size).toBe(labels.length)
  })
})

describe("CLEANUP 6: estimate hub", () => {
  it("is indexable, in the sitemap, and lists every project with a unit line", () => {
    expect(hubMetadata.robots?.index).not.toBe(false)
    for (const project of projectList) expect(hubUnitLabel(project)).toMatch(/^per /)
    expect(read("app/sitemap.ts")).toContain('"/estimate"')
  })
})

describe("CLEANUP 7: photo credits", () => {
  it("are small, faint and text-only", () => {
    const src = read("components/unsplash-photo.tsx")
    expect(src).not.toContain("bg-black/55")
    expect(src).not.toContain("rounded-full bg-black")
    expect(src).toContain("text-[10px]")
    expect(src).toContain("text-white/70")
    expect(src).toContain("min-h-6")
  })
})

describe("CLEANUP 1, 11, 14, 15, 16: grid, footer, buttons, bars, spacing", () => {
  it("public pages use the header container", () => {
    for (const file of ["components/guide-screen.tsx", "app/tools/page.tsx", "app/guides/page.tsx", "app/guides/[slug]/page.tsx", "app/quote-checker/page.tsx", "app/estimates/page.tsx", "app/locations/page.tsx"]) {
      const src = read(file)
      expect(src, file).not.toContain("max-w-6xl")
      expect(src, file).toContain("max-w-[1280px]")
    }
    expect(read("components/guide-screen.tsx")).toContain("lg:grid-cols-12")
  })
  it("footer sits on the 12-column grid", () => {
    const src = read("components/site-chrome.tsx")
    expect(src).toContain("lg:grid-cols-12")
    expect(src).not.toContain("lg:grid-cols-[1.3fr_1fr_1fr_1.2fr_1.2fr]")
  })
  it("defines one primary, secondary and tertiary button", () => {
    const css = read("app/globals.css")
    for (const name of [".btn-primary", ".btn-secondary", ".btn-tertiary"]) expect(css).toContain(name)
  })
  it("the /list page uses the shared mobile summary bar", () => {
    const src = read("components/result-view.tsx")
    expect(src).toContain("<MobileSummaryBar")
    expect(src).toContain("Quality levels")
    expect(src).toContain("Sketch & 3D")
    expect(src).toContain("Tools & permits")
    expect(src).toContain("Estimated installed cost")
  })
  it("financing is a collapsed panel below the guide content", () => {
    const src = read("components/guide-screen.tsx")
    expect(src).toContain("Paying over time?")
    expect(src.indexOf("<FaqSection")).toBeLessThan(src.indexOf("Paying over time?"))
  })
})

describe("CLEANUP 9: calculators point to job estimates", () => {
  it("only links to cost pages that exist", () => {
    for (const { href } of Object.values(TOOL_JOB_PAGE)) {
      expect(existsSync(`app${href}/page.tsx`), href).toBe(true)
    }
    expect(read("app/tools/page.tsx")).toContain("Quantity calculators (materials only)")
  })
})

describe("CLEANUP 10-11: trust strip, badge and footer copy", () => {
  it("drops 'Free', the homepage trust strip, and keeps the footer wording", () => {
    const home = read("app/page.tsx")
    const footer = read("components/site-chrome.tsx")
    expect(home).not.toContain("No account · Prices dated")
    expect(home).not.toContain("bg-tape-soft")
    for (const title of ["No account", "Dated prices, ", "Labor adjusted by ZIP", "No contact info needed"]) expect(home).not.toContain(`"${title}"`)
    expect(footer).toContain("Planning estimates from a dated price file and BLS wage data. Not quotes.")
    expect(footer).toContain("Price file dated November 2026")
    for (const source of [home, footer]) {
      expect(source).not.toMatch(/Free, and no account|Free · No account|Free, no account/)
      expect(source.toLowerCase()).not.toContain("free calculators")
    }
  })
})

describe("UI cleanup pass: library skeleton, quote checker, and card city line", () => {
  it("uses a filter-and-card skeleton on /estimates", () => {
    const src = read("app/estimates/page.tsx")
    expect(src).toContain("<LibrarySkeleton />")
    expect(src).not.toContain('fallback={<p className="mt-6 text-sm">Loading the library…</p>}')
    expect(src).toContain("projectList.map")
    expect(src).toContain("aspect-[4/3]")
  })
  it("drops the quote-checker storage line and the doubled Typical prefix", () => {
    expect(read("components/quote-checker.tsx")).not.toContain("Nothing on this page is stored or sent.")
    const fields = read("components/planning-fields.tsx")
    expect(fields).not.toContain("Typical: {profile.hint}")
    expect(fields).toContain("/^typical\\b/i.test(profile.hint)")
  })
  it("hides the estimate card city line when the title already contains the city", () => {
    const src = read("components/estimate-cards.tsx")
    expect(src).toContain("titleHasCity")
    expect(src).toContain("estimate.title.toLowerCase().includes(estimate.city.toLowerCase())")
  })
})

describe("Review fixes: /tools cards and /list thumbnail", () => {
  it("keeps each /tools card one box with its estimate link inside, so rows line up", () => {
    const tools = read("app/tools/page.tsx")
    expect(tools).toMatch(/<li className="flex h-full min-w-0 flex-col rounded-2xl border/)
  })
  it("has no linked credit on the small /list thumbnail (the footer credits it)", () => {
    expect(read("components/result-view.tsx")).not.toMatch(/width=\{300\} height=\{300\}[^>]*linked/)
  })
})
