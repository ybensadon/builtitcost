/**
 * Every URL with Search Console impressions must stay a live route (spec section 6). A URL may only leave
 * this list's "live" state through a 301 in next.config.ts, and none of them has one today.
 */
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import nextConfig from "@/next.config"
import { projectList } from "@/data/projects"
import { GSC_PAGES_WITH_IMPRESSIONS, LOCATIONS_WITH_IMPRESSIONS } from "@/data/gsc-pages-with-impressions"
import { isKnownGuideSlug, isKnownToolSlug } from "@/lib/known-pages"
import { isIndexedLocation } from "@/lib/location-index"
import { LEGACY_TYPE_PLAN } from "@/lib/estimator/jobs"

const appDir = path.resolve(__dirname, "..", "app")

function staticPageExists(urlPath: string): boolean {
  if (urlPath === "/") return fs.existsSync(path.join(appDir, "page.tsx"))
  return fs.existsSync(path.join(appDir, urlPath.slice(1), "page.tsx"))
}

describe("URLs with Search Console impressions", () => {
  it("lists 81 paths", () => {
    expect(GSC_PAGES_WITH_IMPRESSIONS).toHaveLength(81)
  })

  it("each resolves to a route in this repo", () => {
    const missing: string[] = []
    for (const { path: urlPath } of GSC_PAGES_WITH_IMPRESSIONS) {
      const [, first, second] = urlPath.split("/")
      let ok: boolean
      if (first === "guides" && second) ok = isKnownGuideSlug(second)
      else if (first === "tools" && second) ok = isKnownToolSlug(second)
      else if ((first === "locations" || first === "estimates") && second) ok = /^[a-z0-9-]+$/.test(second) && fs.existsSync(path.join(appDir, first, "[slug]", "page.tsx"))
      else ok = staticPageExists(urlPath)
      if (!ok) missing.push(urlPath)
    }
    expect(missing).toEqual([])
  })

  it("redirects none of them except the known, pre-existing 301s", async () => {
    // Already live before the estimator rebuild (data/slug-redirects.json: library slug that carried the wrong size).
    const KNOWN_301S: Record<string, string> = {
      "/estimates/vanity-replacement-120-sq-ft-premium-miami-fl-v7g05": "/estimates/vanity-replacement-premium-miami-fl-v7g05",
    }
    const redirects = (await nextConfig.redirects?.()) ?? []
    const bySource = new Map(redirects.filter((redirect) => !redirect.has).map((redirect) => [redirect.source, redirect]))
    const redirected = GSC_PAGES_WITH_IMPRESSIONS.filter((row) => bySource.has(row.path))
    for (const row of redirected) {
      const redirect = bySource.get(row.path)!
      expect(KNOWN_301S[row.path], row.path).toBe(redirect.destination)
      expect("statusCode" in redirect ? redirect.statusCode : redirect.permanent ? 308 : 307).toBe(301)
    }
    expect(redirected.map((row) => row.path).sort()).toEqual(Object.keys(KNOWN_301S).sort())
  })

  it("keeps the root cost pages of folded and retired estimators", () => {
    const pages = new Set(projectList.map((project) => "/" + project.guideSlug))
    for (const plan of Object.values(LEGACY_TYPE_PLAN)) expect(pages.has(plan.pagePath), plan.pagePath).toBe(true)
  })

  it("indexes every location page with impressions, including Grand Rapids and St. Louis", () => {
    expect(LOCATIONS_WITH_IMPRESSIONS.size).toBe(12)
    for (const slug of ["grand-rapids-mi", "st-louis-mo"]) {
      expect(LOCATIONS_WITH_IMPRESSIONS.has(slug)).toBe(true)
      expect(isIndexedLocation({ slug, count: 1 })).toBe(true)
    }
    expect(isIndexedLocation({ slug: "nowhere-xx", count: 2 })).toBe(false)
    expect(isIndexedLocation({ slug: "nowhere-xx", count: 3 })).toBe(true)
  })
})
