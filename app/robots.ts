import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/workspace", "/api/photos", "/api/admin", "/api/estimate", "/admin"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
