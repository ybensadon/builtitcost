import { LOCATIONS_WITH_IMPRESSIONS } from "@/data/gsc-pages-with-impressions"
import { MIN_INDEXED_LOCATION_ESTIMATES } from "@/lib/estimates-store"

/**
 * A location page is indexed (and listed in the sitemap) once it holds three public estimates, or when it
 * already earns Search Console impressions (owner decision, Dec 13, 2026: index the local pages that get
 * impressions, e.g. Grand Rapids and St. Louis).
 */
export function isIndexedLocation(location: { slug: string; count: number }): boolean {
  return location.count >= MIN_INDEXED_LOCATION_ESTIMATES || LOCATIONS_WITH_IMPRESSIONS.has(location.slug)
}
