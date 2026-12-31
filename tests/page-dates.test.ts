import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { PAGE_CREATED } from "@/data/page-dates"
import { guideList } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { projectList } from "@/data/projects"
import { toIsoDate } from "@/lib/dates"
import { webApplicationLd, webPageLd } from "@/lib/jsonld"
import { createdLabel, pageCreatedIso } from "@/lib/page-dates"

const ROOT = path.resolve(__dirname, "..")
const BUILD_DAY = "2026-12-31"

function read(file: string): string {
  return fs.readFileSync(path.join(ROOT, file), "utf8")
}

describe("page created dates", () => {
  it("records a git first-publish date for every indexable static path, never the build day", () => {
    const paths = [
      "/",
      "/guides",
      "/guides/glossary",
      "/guides/checklists",
      "/tools",
      "/tools/financing-calculator",
      "/tools/remodel-roi",
      "/locations",
      "/estimate",
      "/estimates",
      "/methodology",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
      "/quote-checker",
      ...projectList.map((project) => `/${project.guideSlug}`),
      ...guideList.map((guide) => `/guides/${guide.slug}`),
      ...toolList.map((tool) => `/tools/${tool.slug}`),
    ]
    expect(new Set(paths).size).toBe(paths.length)
    for (const pagePath of paths) {
      const iso = pageCreatedIso(pagePath)
      expect(iso, pagePath).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      // The retaining-wall quote guide shipped on the build day; every older page keeps its earlier first-publish date.
      if (pagePath !== "/guides/what-to-look-for-in-a-retaining-wall-quote") {
        expect(iso, pagePath).not.toBe(BUILD_DAY)
      }
      expect(PAGE_CREATED[pagePath], pagePath).toBe(iso)
    }
    expect(pageCreatedIso("/guides/what-to-look-for-in-a-retaining-wall-quote")).toBe("2026-12-31")
    expect(pageCreatedIso("/guides/concrete-cost-per-yard")).toBe("2026-11-30")
    expect(pageCreatedIso("/deck-building-cost")).toBe("2026-11-22")
    expect(pageCreatedIso("/guides/home-project-cost-report")).toBe("2026-12-05")
    expect(pageCreatedIso("/guides/12x16-deck-cost")).toBe("2026-12-29")
    expect(createdLabel("2026-11-22")).toBe("Created November 22, 2026")
  })

  it("keeps guide dateModified on the existing updated field and sets datePublished from page-dates", () => {
    const source = read("app/guides/[slug]/page.tsx")
    expect(source).toContain("datePublished: pageCreatedIso(`/guides/${guide.slug}`)")
    expect(source).toContain("dateModified: toIsoDate(guide.updated)")
    expect(source).not.toMatch(/Updated \{guide\.updated\}/)
    const wood = guideList.find((guide) => guide.slug === "wood-fence-cost-per-foot")
    expect(wood).toBeTruthy()
    expect(toIsoDate(wood!.updated)).toBe("2026-12-10")
    expect(pageCreatedIso("/guides/wood-fence-cost-per-foot")).toBe("2026-11-30")
  })

  it("adds datePublished to tool JSON-LD and leaves dateModified on the existing updated value", () => {
    const slab = toolList.find((tool) => tool.slug === "concrete-slab")
    expect(slab).toBeTruthy()
    const ld = webApplicationLd({
      name: slab!.title,
      description: slab!.description,
      href: "/tools/concrete-slab",
      updated: slab!.updated ?? "November 30, 2026",
    })
    expect(ld.datePublished).toBe("2026-11-30")
    expect(ld.dateModified).toBe(toIsoDate(slab!.updated ?? "November 30, 2026"))
    const financing = webApplicationLd({
      name: "Home improvement and construction loan calculator",
      description: "x",
      href: "/tools/financing-calculator",
      updated: "December 14, 2026",
    })
    expect(financing.datePublished).toBe("2026-11-30")
    expect(financing.dateModified).toBe("2026-12-14")
  })

  it("puts the Created line on guides and cost pages only, and removes visible Updated lines", () => {
    const withLine = [
      "app/guides/[slug]/page.tsx",
      "components/guide-screen.tsx",
      "components/estimator/estimator-page.tsx",
    ]
    const withoutLine = [
      "app/page.tsx",
      "app/tools/page.tsx",
      "app/tools/[slug]/page.tsx",
      "app/tools/financing-calculator/page.tsx",
      "app/tools/remodel-roi/page.tsx",
      "app/guides/page.tsx",
      "app/guides/glossary/page.tsx",
      "app/guides/checklists/page.tsx",
      "app/locations/page.tsx",
      "app/locations/[slug]/page.tsx",
      "app/estimates/page.tsx",
      "app/estimates/[slug]/page.tsx",
      "app/methodology/page.tsx",
      "app/quote-checker/page.tsx",
      "components/info-page.tsx",
      "app/about/page.tsx",
      "app/contact/page.tsx",
      "app/privacy/page.tsx",
      "app/terms/page.tsx",
    ]
    for (const file of withLine) {
      const source = read(file)
      expect(source, file).toContain("<CreatedDate")
      expect(source, file).not.toMatch(/>Updated \{/)
      expect(source, file).not.toContain("· Updated")
    }
    for (const file of withoutLine) {
      const source = read(file)
      expect(source, file).not.toContain("<CreatedDate")
      expect(source, file).not.toMatch(/>Updated \{/)
      expect(source, file).not.toContain("Updated December")
      expect(source, file).not.toContain("· Updated")
    }
    expect(read("components/created-date.tsx")).toContain('<time dateTime={date}>{createdLabel(date)}</time>')
    expect(read("app/page.tsx")).toContain("webPageLd(")
    expect(read("app/tools/[slug]/page.tsx")).toContain("webApplicationLd(")
    expect(read("app/locations/[slug]/page.tsx")).toContain("published: location.publishedAt")
    expect(read("components/info-page.tsx")).toContain("webPageLd(")
  })

  it("uses the location's earliest estimate as datePublished and keeps dateModified on updatedAt", () => {
    const ld = webPageLd({
      name: "Remodel estimates in Austin, TX",
      path: "/locations/austin-tx",
      published: "2026-11-22T15:04:05.000Z",
      modified: "2026-12-01T08:00:00.000Z",
    })
    expect(ld.datePublished).toBe("2026-11-22")
    expect(ld.dateModified).toBe("2026-12-01")
  })
})
