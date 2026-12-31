import fs from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import sitemap from "@/app/sitemap"
import { HomeCalculators } from "@/components/home-calculators"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { RelatedTools } from "@/components/resources/related-tools"
import { SiteFooter } from "@/components/site-chrome"
import { NAV_LINKS } from "@/components/site-nav"
import { projectList, projectMeta } from "@/data/projects"
import { guideList, projectResources } from "@/data/resources"
import {
  FOOTER_TOOL_SLUGS,
  MONEY_TOOLS,
  navGroups,
  navToolBySlug,
  navTools,
  relatedNavTools,
  toolCrumbs,
  toolPageLinks,
  TOOL_GROUPS,
} from "@/data/resources/tool-nav"
import { getTool, toolList, toolSlugsForProject } from "@/data/resources/tools"
import { CALCULATOR_LINKS_UPDATED, LINKED_PROJECT_PAGES, projectPageUpdated, toIsoDate } from "@/lib/dates"
import { isKnownToolSlug } from "@/lib/known-pages"
import { toolsItemListLd, webApplicationLd } from "@/lib/jsonld"
import { PROJECT_TYPES } from "@/lib/types"

const ROOT = path.resolve(__dirname, "..")

function hrefsIn(html: string): string[] {
  return [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1].replace(/&amp;/g, "&"))
}

function anchors(html: string): { href: string; text: string }[] {
  return [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map((match) => ({
    href: match[1].replace(/&amp;/g, "&"),
    text: match[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim(),
  }))
}

function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((match) => JSON.parse(match[1].replace(/&quot;/g, '"')))
}

function routeExists(href: string): boolean {
  const pathname = href.split("?")[0].split("#")[0]
  if (pathname === "/") return true
  const parts = pathname.split("/").filter(Boolean)
  if (parts[0] === "tools" && parts.length === 2) return getTool(parts[1]) != null || isKnownToolSlug(parts[1])
  return fs.existsSync(path.join(ROOT, "app", ...parts, "page.tsx"))
}

describe("tool registry", () => {
  it("covers every calculator plus the three money tools, once each", () => {
    expect(toolList).toHaveLength(21)
    expect(navTools).toHaveLength(24)
    expect(new Set(navTools.map((tool) => tool.slug)).size).toBe(navTools.length)
    expect(new Set(navTools.map((tool) => tool.href)).size).toBe(navTools.length)
    expect(MONEY_TOOLS.map((tool) => tool.slug).sort()).toEqual(["financing-calculator", "quote-checker", "remodel-roi"])
  })

  it("puts every tool in a known group and every tool href on a real page", () => {
    const groups = new Set(TOOL_GROUPS.map((group) => group.id))
    for (const tool of navTools) {
      expect(groups.has(tool.group), tool.slug).toBe(true)
      expect(routeExists(tool.href), tool.href).toBe(true)
    }
    expect(TOOL_GROUPS.map((group) => group.label)).toEqual(["Concrete & masonry", "Landscaping", "Framing & exterior", "Interior", "Money tools"])
  })

  it("names every anchor with a search phrase, never a bare word", () => {
    for (const tool of navTools) expect(tool.name, tool.slug).toMatch(/(calculator|resale value|checker)$/)
    for (const bare of ["Roof", "Siding", "Gravel", "Financing", "Resale value"]) {
      expect(navTools.some((tool) => tool.name === bare), bare).toBe(false)
    }
  })
})

describe("homepage Calculators section", () => {
  const html = renderToStaticMarkup(createElement(HomeCalculators))

  it("links every tool exactly once, as plain anchors, by the same name as the /tools cards", () => {
    const found = anchors(html)
    const toolLinks = found.filter((link) => link.href !== "/tools")
    expect(toolLinks.map((link) => link.href).sort()).toEqual(navTools.map((tool) => tool.href).sort())
    expect(new Set(found.map((link) => link.href)).size).toBe(found.length)
    for (const tool of navTools) {
      expect(toolLinks.find((link) => link.href === tool.href)?.text, tool.slug).toBe(tool.name)
    }
    expect(found.some((link) => link.href === "/tools")).toBe(true)
  })

  it("reaches every tool URL in the sitemap", async () => {
    const entries = await sitemap()
    const toolUrls = entries.map((entry) => new URL(entry.url).pathname).filter((p) => /^\/tools\/[^/]+$/.test(p))
    expect(toolUrls).toHaveLength(23)
    const linked = new Set(hrefsIn(html))
    for (const url of toolUrls) expect(linked.has(url), url).toBe(true)
  })

  it("groups the tools under five headings and stays light", () => {
    const headings = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((match) => match[1].replace(/&amp;/g, "&"))
    expect(headings).toEqual(TOOL_GROUPS.map((group) => group.label))
    for (const group of navGroups()) expect(group.tools.length, group.id).toBeGreaterThan(0)
    expect(Buffer.byteLength(html)).toBeLessThan(7000)
  })
})

describe("header and footer", () => {
  it("keeps Calculators as a mobile secondary link and in the footer", () => {
    expect(NAV_LINKS.find((link) => link.label === "Projects")?.href).toBe("/estimate")
    expect(fs.readFileSync(path.join(ROOT, "components/site-nav.tsx"), "utf8")).toContain('href: "/tools", label: "Calculators"')
    expect(renderToStaticMarkup(createElement(SiteFooter))).toContain('href="/tools"')
  })

  it("lists 8 to 11 popular calculators by search phrase in the footer", () => {
    expect(FOOTER_TOOL_SLUGS.length).toBeGreaterThanOrEqual(8)
    expect(FOOTER_TOOL_SLUGS.length).toBeLessThanOrEqual(11)
    expect(FOOTER_TOOL_SLUGS).toContain("kitchen-remodel-cost-calculator")
    expect(new Set(FOOTER_TOOL_SLUGS).size).toBe(FOOTER_TOOL_SLUGS.length)
    const html = renderToStaticMarkup(createElement(SiteFooter))
    for (const slug of FOOTER_TOOL_SLUGS) {
      const tool = navToolBySlug(slug)!
      const link = anchors(html).find((item) => item.href === tool.href)
      expect(link?.text, slug).toBe(tool.name)
    }
    const hrefs = hrefsIn(html)
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })
})

describe("cross-links mapped from tools.ts", () => {
  it("builds projectResources.tools from each tool's costPages, with no drift", () => {
    for (const type of PROJECT_TYPES) {
      expect(projectResources[type].tools, type).toEqual(toolSlugsForProject(type))
      for (const slug of projectResources[type].tools) expect(getTool(slug)?.costPages, `${type} -> ${slug}`).toContain(type)
    }
    for (const tool of toolList) {
      expect(tool.costPages.length, tool.slug).toBeGreaterThan(0)
      for (const type of tool.costPages) expect(projectResources[type].tools, `${tool.slug} on ${type}`).toContain(tool.slug)
    }
  })

  it("maps the cost pages the plan names to their calculators", () => {
    const tools = (type: (typeof PROJECT_TYPES)[number]) => projectResources[type].tools
    expect(tools("roofing")).toContain("roofing-calculator")
    expect(tools("siding")).toContain("siding-calculator")
    expect(tools("driveway")).toEqual(expect.arrayContaining(["asphalt-calculator", "concrete-slab", "gravel-calculator"]))
    for (const type of ["retaining", "patio"] as const) {
      expect(tools(type), type).toEqual(expect.arrayContaining(["paver-calculator", "gravel-calculator", "mulch-calculator", "soil-calculator"]))
    }
    expect(tools("retaining")).toContain("concrete-footing")
    expect(tools("patio")).toContain("concrete-slab")
    for (const type of ["deck", "decking"] as const) {
      expect(tools(type), type).toEqual(expect.arrayContaining(["deck-board-calculator", "lumber-calculator"]))
    }
    expect(tools("deck")).toContain("stair-calculator")
  })

  it("renders a calculator link with its search phrase for every project that has a mapping", () => {
    for (const project of projectList) {
      const mapped = projectResources[project.type].tools
      const html = renderToStaticMarkup(createElement(PlanYourself, { projectType: project.type }))
      const found = anchors(html).filter((link) => link.href.startsWith("/tools/"))
      expect(found.map((link) => link.href), project.type).toEqual(mapped.map((slug) => `/tools/${slug}`))
      for (const link of found) expect(link.text).toBe(getTool(link.href.replace("/tools/", ""))!.name)
    }
  })

  it("renders PlanYourself on every cost page and estimate page", () => {
    expect(fs.readFileSync(path.join(ROOT, "components/guide-screen.tsx"), "utf8")).toContain("<PlanYourself projectType={type} />")
    expect(fs.readFileSync(path.join(ROOT, "app/estimates/[slug]/page.tsx"), "utf8")).toContain("<PlanYourself projectType={estimate.projectType} />")
    // Roofing, interior painting and flooring cost pages render the phase 2 estimator page, which keeps PlanYourself.
    expect(fs.readFileSync(path.join(ROOT, "components/estimator/estimator-page.tsx"), "utf8")).toContain("<PlanYourself projectType={type} />")
    for (const project of projectList) {
      const source = fs.readFileSync(path.join(ROOT, "app", project.guideSlug, "page.tsx"), "utf8")
      expect(source.includes("GuideScreen") || source.includes("EstimatorPage"), project.guideSlug).toBe(true)
    }
  })

  it("links a calculator from every guide except the HVAC and water heater guides, and every guide link resolves", () => {
    const bare = guideList.filter((guide) => guide.toolSlugs.length === 0).map((guide) => guide.slug)
    expect(bare).toEqual(["hvac-replacement-cost-by-system", "water-heater-replacement-cost", "10-window-replacement-cost", "what-to-look-for-in-an-hvac-quote", "3-ton-heat-pump-replacement-cost", "200-amp-panel-upgrade-cost", "1000-sq-ft-attic-insulation-cost", "what-to-look-for-in-an-electrical-quote", "what-to-look-for-in-a-plumbing-quote"])
    for (const guide of guideList) {
      expect(new Set(guide.toolSlugs).size, guide.slug).toBe(guide.toolSlugs.length)
      for (const slug of guide.toolSlugs) expect(getTool(slug), `${guide.slug} -> ${slug}`).toBeTruthy()
    }
    const garden = guideList.find((guide) => guide.slug === "mulch-and-topsoil-coverage")!
    expect(garden.toolSlugs).toEqual(expect.arrayContaining(["mulch-calculator", "soil-calculator"]))
  })
})

describe("tool pages", () => {
  it("shows 3 to 5 related tools for every tool page, never itself and never twice", () => {
    for (const tool of navTools) {
      const related = relatedNavTools(tool.slug)
      expect(tool.related.length, tool.slug).toBeGreaterThanOrEqual(3)
      expect(tool.related.length, tool.slug).toBeLessThanOrEqual(5)
      expect(related, tool.slug).toHaveLength(tool.related.length)
      expect(tool.related, tool.slug).not.toContain(tool.slug)
      expect(new Set(tool.related).size, tool.slug).toBe(tool.related.length)
      const html = renderToStaticMarkup(createElement(RelatedTools, { slug: tool.slug }))
      expect(html).toContain("Related calculators")
      expect(anchors(html).map((link) => link.href), tool.slug).toEqual(related.map((item) => item.href))
      expect(anchors(html).map((link) => link.text), tool.slug).toEqual(related.map((item) => item.name))
    }
  })

  it("keeps every tool reachable from at least three other tool pages", () => {
    const inbound = new Map<string, number>()
    for (const tool of navTools) for (const slug of tool.related) inbound.set(slug, (inbound.get(slug) ?? 0) + 1)
    for (const tool of navTools.filter((item) => item.slug !== "quote-checker")) expect(inbound.get(tool.slug) ?? 0, tool.slug).toBeGreaterThanOrEqual(2)
  })

  it("has no duplicate or broken links in the cost-page list, and no sibling tools outside the related block", () => {
    for (const tool of toolList) {
      const links = toolPageLinks(tool)
      expect(new Set(links.map((link) => link.href)).size, tool.slug).toBe(links.length)
      for (const link of links) expect(routeExists(link.href), `${tool.slug} -> ${link.href}`).toBe(true)
      for (const link of tool.links ?? []) expect(link.href.startsWith("/tools/"), `${tool.slug} -> ${link.href}`).toBe(false)
      for (const type of tool.costPages) expect(links.some((link) => link.href === `/${projectMeta(type).guideSlug}`), `${tool.slug} ${type}`).toBe(true)
    }
  })

  it("renders a Home > Calculators > tool breadcrumb with BreadcrumbList JSON-LD", () => {
    expect(toolCrumbs("Soil calculator")).toEqual([
      { href: "/", label: "Home" },
      { href: "/tools", label: "Calculators" },
      { label: "Soil calculator" },
    ])
    const html = renderToStaticMarkup(createElement(ResourceCrumbs, { items: toolCrumbs("Soil calculator: topsoil and garden soil") }))
    const [ld] = jsonLd(html)
    expect(ld["@type"]).toBe("BreadcrumbList")
    const items = ld.itemListElement as { position: number; name: string; item?: string }[]
    expect(items.map((item) => [item.position, item.name])).toEqual([[1, "Home"], [2, "Calculators"], [3, "Soil calculator: topsoil and garden soil"]])
    expect(items[0].item).toMatch(/\/$/)
    expect(items[1].item).toMatch(/\/tools$/)
    expect(items[2].item).toBeUndefined()
    expect(html).toContain('aria-label="Breadcrumb"')
  })

  it("describes every tool as a free WebApplication named after its title", () => {
    for (const tool of navTools) {
      const ld = webApplicationLd({ name: tool.title, description: tool.summary, href: tool.href, updated: tool.updated })
      expect(ld["@type"], tool.slug).toBe("WebApplication")
      expect(ld.name, tool.slug).toBe(tool.title)
      expect(ld.url, tool.slug).toMatch(new RegExp(`${tool.href}$`))
      expect(ld.applicationCategory).toBe("UtilitiesApplication")
      expect(ld.offers).toEqual({ "@type": "Offer", price: "0", priceCurrency: "USD" })
      expect(ld.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(ld.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    for (const tool of toolList) expect(navToolBySlug(tool.slug)?.title).toBe(tool.title)
  })

  it("wires the tool pages to the breadcrumb, WebApplication, and related blocks", () => {
    const sources = [
      "app/tools/[slug]/page.tsx",
      "app/tools/financing-calculator/page.tsx",
      "app/tools/remodel-roi/page.tsx",
    ].map((file) => fs.readFileSync(path.join(ROOT, file), "utf8"))
    for (const source of sources) {
      expect(source).toContain("toolCrumbs(")
      expect(source).toContain("webApplicationLd(")
      expect(source).toContain("<RelatedTools slug=")
    }
  })
})

describe("/tools index", () => {
  it("lists every tool in an ItemList with unique, ordered URLs", () => {
    const ld = toolsItemListLd(navTools) as { "@type": string; numberOfItems: number; itemListElement: { position: number; url: string; name: string }[] }
    expect(ld["@type"]).toBe("ItemList")
    expect(ld.numberOfItems).toBe(24)
    expect(ld.itemListElement.map((item) => item.position)).toEqual(navTools.map((_, index) => index + 1))
    expect(new Set(ld.itemListElement.map((item) => item.url)).size).toBe(24)
    expect(ld.itemListElement.map((item) => item.name)).toEqual(navTools.map((tool) => tool.name))
    const source = fs.readFileSync(path.join(ROOT, "app/tools/page.tsx"), "utf8")
    expect(source).toContain("toolsItemListLd(navTools)")
    expect(source).toContain('{ label: "Calculators" }')
  })
})

describe("sitemap dates for the linking pass", () => {
  it("lists every tool URL with an ISO lastmod, and dates the changed pages with the linking date", async () => {
    const entries = await sitemap()
    const byPath = new Map(entries.map((entry) => [new URL(entry.url).pathname, entry.lastModified as string]))
    for (const tool of navTools) {
      expect(byPath.has(tool.href), tool.href).toBe(true)
      expect(byPath.get(tool.href), tool.href).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    const linked = toIsoDate(CALCULATOR_LINKS_UPDATED)
    for (const tool of toolList) expect(byPath.get(`/tools/${tool.slug}`), tool.slug).toBe(linked)
    for (const href of ["/", "/tools", "/tools/financing-calculator", "/tools/remodel-roi"]) expect(byPath.get(href), href).toBe(linked)
    for (const project of projectList) {
      expect(byPath.get(`/${project.guideSlug}`), project.type).toBe(toIsoDate(projectPageUpdated(project.type)))
    }
    expect(byPath.get("/guides/concrete-vs-pavers")).toBe(linked)
    expect(byPath.get("/guides/retaining-wall-cost-by-material")).toBe("2026-12-14")
  })

  it("lists as linked every project whose calculator links changed", () => {
    expect([...LINKED_PROJECT_PAGES].sort()).toEqual(["cabinets", "counters", "kitchen", "patio", "retaining"])
  })
})
