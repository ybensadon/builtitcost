import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/workspace",
        "/api/photos",
        "/api/admin",
        "/api/estimate",
        "/admin",
        // AI visualizer (feature-flagged): private, noindex, never in the sitemap.
        "/api/visualizer",
        "/*/visualize",
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
