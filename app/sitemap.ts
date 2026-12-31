import type { MetadataRoute } from "next"
import { projectList } from "@/data/projects"
import { guideList } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { CALCULATOR_LINKS_UPDATED, HOME_AND_TOOLS_INDEX_UPDATED, projectPageUpdated, SITE_PAGES_UPDATED, PROJECT_PAGES_UPDATED, TOOLS_UPDATED, toIsoDate } from "@/lib/dates"
import { listLocations, listSitemapEstimates } from "@/lib/estimates-store"
import { isIndexedLocation } from "@/lib/location-index"
import { siteUrl } from "@/lib/site"

type Entry = MetadataRoute.Sitemap[number]

/**
 * Every lastModified is the date that page's content last really changed.
 * Nothing here uses the deploy date. /start is left out: it is an interactive
 * wizard with no server-rendered intro.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const url = (path: string) => `${base}${path || "/"}`
  const staticPages: { path: string; date: string; priority: number }[] = [
    { path: "", date: HOME_AND_TOOLS_INDEX_UPDATED, priority: 1 },
    { path: "/estimate", date: PROJECT_PAGES_UPDATED, priority: 0.8 },
    { path: "/estimates", date: PROJECT_PAGES_UPDATED, priority: 0.7 },
    { path: "/locations", date: PROJECT_PAGES_UPDATED, priority: 0.5 },
    { path: "/tools", date: HOME_AND_TOOLS_INDEX_UPDATED, priority: 0.7 },
    { path: "/tools/financing-calculator", date: CALCULATOR_LINKS_UPDATED, priority: 0.7 },
    { path: "/tools/remodel-roi", date: CALCULATOR_LINKS_UPDATED, priority: 0.7 },
    { path: "/guides", date: TOOLS_UPDATED, priority: 0.7 },
    { path: "/guides/glossary", date: TOOLS_UPDATED, priority: 0.7 },
    { path: "/guides/checklists", date: TOOLS_UPDATED, priority: 0.7 },
    { path: "/methodology", date: SITE_PAGES_UPDATED, priority: 0.7 },
    { path: "/about", date: SITE_PAGES_UPDATED, priority: 0.5 },
    { path: "/contact", date: SITE_PAGES_UPDATED, priority: 0.3 },
    { path: "/privacy", date: SITE_PAGES_UPDATED, priority: 0.3 },
    { path: "/terms", date: SITE_PAGES_UPDATED, priority: 0.3 },
    { path: "/quote-checker", date: TOOLS_UPDATED, priority: 0.7 },
  ]
  let estimates: { slug: string; updatedAt: string }[] = []
  let locations: { slug: string; count: number; updatedAt: string }[] = []
  try {
    ;[estimates, locations] = await Promise.all([listSitemapEstimates(), listLocations()])
  } catch {
    estimates = []
    locations = []
  }
  const entries: Entry[] = [
    ...staticPages.map((page) => ({
      url: url(page.path),
      lastModified: toIsoDate(page.date),
      changeFrequency: "weekly" as const,
      priority: page.priority,
    })),
    ...toolList.map((tool) => ({
      url: url(`/tools/${tool.slug}`),
      lastModified: toIsoDate(tool.updated ?? TOOLS_UPDATED),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...guideList.map((guide) => ({
      url: url(`/guides/${guide.slug}`),
      lastModified: toIsoDate(guide.updated),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...projectList.map((project) => ({
      url: url(`/${project.guideSlug}`),
      lastModified: toIsoDate(projectPageUpdated(project.type)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    // Locations below the three-estimate floor are noindex and stay out, unless they earn impressions.
    ...locations
      .filter((location) => isIndexedLocation(location))
      .map((location) => ({
        url: url(`/locations/${location.slug}`),
        lastModified: location.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.5,
      })),
    ...estimates.map((estimate) => ({
      url: url(`/estimates/${estimate.slug}`),
      lastModified: estimate.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]
  return entries
}
