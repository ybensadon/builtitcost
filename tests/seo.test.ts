import { describe, expect, it } from "vitest"
import nextConfig from "@/next.config"
import robots from "@/app/robots"
import { guideList, projectResources } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { toIsoDate } from "@/lib/dates"
import { MIN_INDEXED_LOCATION_ESTIMATES } from "@/lib/estimates-store"

const WOOD_FENCE = "wood-fence-cost-per-foot"
const EGRESS = "basement-egress-window-cost"

function rulesOf(robotsFile: ReturnType<typeof robots>) {
  return Array.isArray(robotsFile.rules) ? robotsFile.rules[0] : robotsFile.rules
}

function relatedTo(slug: string): string[] {
  return guideList.filter((guide) => guide.related.includes(slug)).map((guide) => guide.slug)
}

function hubsTo(slug: string): string[] {
  return Object.entries(projectResources)
    .filter(([, links]) => links.guides.includes(slug))
    .map(([type]) => type)
}

function toolsTo(slug: string): string[] {
  return toolList.filter((tool) => tool.guideSlugs.includes(slug)).map((tool) => tool.slug)
}

describe("robots.txt", () => {
  it("allows the homepage and only disallows workspace, photo, admin, and estimate API paths", () => {
    const rules = rulesOf(robots())
    expect(rules.allow).toBe("/")
    // The last two are the feature-flagged AI visualizer (private, noindex): no existing page path matches them.
    expect(rules.disallow).toEqual(["/workspace", "/api/photos", "/api/admin", "/api/estimate", "/admin", "/api/visualizer", "/*/visualize"])
  })
})

describe("www host", () => {
  it("permanently redirects www.builditcost.com to the apex", async () => {
    const redirects = (await nextConfig.redirects?.()) ?? []
    const www = redirects.find((redirect) =>
      redirect.has?.some((rule) => rule.type === "host" && rule.value === "www.builditcost.com"),
    )
    expect(www).toMatchObject({
      source: "/:path*",
      destination: "https://builditcost.com/:path*",
      permanent: true,
    })
  })
})

describe("sitemap lastmod", () => {
  it("derives each guide lastmod from that guide's updated date", () => {
    for (const guide of guideList) {
      expect(toIsoDate(guide.updated)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
    const woodFence = guideList.find((guide) => guide.slug === WOOD_FENCE)
    const egress = guideList.find((guide) => guide.slug === EGRESS)
    expect(woodFence).toBeTruthy()
    expect(egress).toBeTruthy()
    expect(toIsoDate(woodFence!.updated)).toBe("2026-12-10")
    expect(toIsoDate(egress!.updated)).toBe("2026-12-24")
  })
})

describe("internal links to under-indexed guides", () => {
  it("adds inbound related, hub, and tool links to the wood fence and egress guides", () => {
    expect(relatedTo(WOOD_FENCE)).toEqual(
      expect.arrayContaining(["plan-a-wood-fence", "how-to-read-a-quote", "permit-basics", "wood-vs-composite-deck"]),
    )
    expect(relatedTo(EGRESS)).toEqual(
      expect.arrayContaining(["permit-basics", "drywall-cost-and-quantities", "how-to-read-a-quote"]),
    )
    expect(relatedTo(WOOD_FENCE).length).toBeGreaterThanOrEqual(3)
    expect(relatedTo(EGRESS).length).toBeGreaterThanOrEqual(3)

    expect(hubsTo(WOOD_FENCE)).toEqual(expect.arrayContaining(["fence"]))
    expect(hubsTo(EGRESS)).toEqual(expect.arrayContaining(["basement", "windows", "addition"]))

    expect(toolsTo(WOOD_FENCE)).toEqual(expect.arrayContaining(["fence-calculator", "concrete-post-holes"]))
    expect(toolsTo(EGRESS)).toEqual(expect.arrayContaining(["drywall-calculator"]))
  })
})

describe("private account-like pages", () => {
  it("asks search engines not to index /my-projects, which is linked from the site header", async () => {
    const { metadata } = await import("@/app/my-projects/layout")
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })
})

describe("thin location pages", () => {
  it("keeps the three-estimate index floor and does not redirect city pages to the kitchen hub", async () => {
    expect(MIN_INDEXED_LOCATION_ESTIMATES).toBe(3)
    const redirects = (await nextConfig.redirects?.()) ?? []
    for (const redirect of redirects) {
      expect(redirect.source).not.toMatch(/\/locations\//)
      expect(redirect.destination).not.toBe("/kitchen-remodel-cost")
      expect(redirect.destination).not.toBe("https://builditcost.com/kitchen-remodel-cost")
    }
  })
})
