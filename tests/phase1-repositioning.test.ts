import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { NAV_LINKS } from "@/components/site-nav"
import { projectList } from "@/data/projects"
import { costPageDescription } from "@/lib/cost-meta"
import { homeFaqs } from "@/lib/home-faq"
import { OPTIONS_HREF, optionsHrefFor, PROJECTS_HREF, QUOTES_HREF } from "@/lib/options"
import { PROJECT_TYPES } from "@/lib/types"
import { metadata as estimateHubMetadata } from "@/app/estimate/page"
import { metadata as homeMetadata } from "@/app/page"

const read = (path: string) => readFileSync(path, "utf8")

describe("Phase 1 repositioning", () => {
  it("uses the approved homepage proposition and keeps the homepage title tag", () => {
    const home = read("app/page.tsx")
    expect(home).toContain("Measure twice.")
    expect(home).toContain("Spend once.")
    expect(home).toContain("Unbiased, pro-level planning so your project fits your needs and your budget.")
    expect(home).toContain('const headline = "Project cost calculator: materials and labor"')
    expect(homeMetadata.title).toEqual({ absolute: "Project cost calculator: materials and labor · BuildItCost" })
    expect(home).toContain("Your options")
    expect(home).not.toContain("Get advice")
    expect(home).not.toContain("tips from contractors")
  })

  it("groups existing pages under Projects, Options, Quotes, and Guides", () => {
    expect(NAV_LINKS.map((link) => link.label)).toEqual(["Projects", "Options", "Quotes", "Guides"])
    expect(NAV_LINKS[0].href).toBe(PROJECTS_HREF)
    expect(NAV_LINKS[1].href).toBe(OPTIONS_HREF)
    expect(NAV_LINKS[2].href).toBe(QUOTES_HREF)
    expect(read("components/site-nav.tsx")).toContain("See options")
    expect(NAV_LINKS.some((link) => link.href === "/estimates")).toBe(false)
  })

  it("makes /estimate indexable and lists it in the sitemap", () => {
    expect(estimateHubMetadata.robots).toBeUndefined()
    expect(read("app/sitemap.ts")).toContain('path: "/estimate"')
    expect(read("components/site-chrome.tsx")).toContain('["/estimate", "Projects"]')
  })

  it("opens comparison content from See options until an intake exists", () => {
    expect(optionsHrefFor("deck")).toBe("/guides/wood-vs-composite-deck")
    expect(optionsHrefFor("kitchen")).toBe("/tools/kitchen-remodel-cost-calculator")
    expect(read("components/quick-start.tsx")).toContain("See options")
    expect(read("components/quick-start.tsx")).toContain("optionsHrefFor")
  })

  it("shows installed totals from the shared labor lookup", () => {
    expect(read("lib/labor.ts")).toContain("export const LABOR_RATES")
    expect(read("lib/estimate.ts")).toContain("laborRates(input.projectType, input.tier)")
    expect(read("components/workspace/workspace.tsx")).toContain("Estimated installed cost")
    expect(read("components/guide-screen.tsx")).toContain("Typical installed ranges")
    expect(read("components/result-view.tsx")).toContain("Estimated installed cost")
    expect(read("app/page.tsx")).toContain("formatInstalledRange")
    expect(projectList).toHaveLength(PROJECT_TYPES.length)
  })

  it("rewrites the labor FAQ and removes the referral sentence", () => {
    const labor = homeFaqs().find((item) => item.question.startsWith("Does the total include labor"))
    expect(labor?.answer).toContain("installed estimate adds materials and labor")
    expect(labor?.answer).not.toContain("materials only")
    expect(read("data/resources/guides-planning.ts")).not.toContain("existing referral path")
    expect(read("data/resources/guides-batch-1230.ts")).not.toContain("The Load button")
    expect(read("components/resources/plan-yourself.tsx")).toContain("Plan this project")
  })

  it("uses the cost-page meta pattern without changing H1s", () => {
    const deck = projectList.find((project) => project.type === "deck")!
    expect(deck.guideTitle).toBe("Deck material cost")
    expect(costPageDescription(deck)).toBe(
      "Plan a deck: compare a new build with replacing only the boards, and see materials and labor costs for your project.",
    )
  })
})
