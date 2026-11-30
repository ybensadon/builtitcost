import type { MetadataRoute } from "next"
import { projectList } from "@/data/projects"
import { guideList } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { listLocations, listSitemapEstimates } from "@/lib/estimates-store"
import { siteUrl } from "@/lib/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const staticRoutes = [
    "",
    "/estimates",
    "/locations",
    "/tools",
    "/tools/financing-calculator",
    "/tools/remodel-roi",
    "/guides",
    "/resources",
    "/resources/glossary",
    "/resources/checklists",
    "/methodology",
    "/quote-checker",
    ...toolList.map((tool) => `/tools/${tool.slug}`),
    ...guideList.map((guide) => `/guides/${guide.slug}`),
    ...projectList.map((project) => `/${project.guideSlug}`),
  ]
  let estimates: { slug: string; updatedAt: string }[] = []
  let locations: { slug: string }[] = []
  try {
    ;[estimates, locations] = await Promise.all([listSitemapEstimates(), listLocations()])
  } catch {
    estimates = []
    locations = []
  }
  return [
    ...staticRoutes.map((path) => ({
      url: `${base}${path || "/"}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...locations.map((location) => ({
      url: `${base}/locations/${location.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...estimates.map((estimate) => ({
      url: `${base}/estimates/${estimate.slug}`,
      lastModified: estimate.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]
}
