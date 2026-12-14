/**
 * Near-duplicate estimate pages held out of search (Dec 14, 2026).
 * They stay public and linked from hubs, city pages, and estimate cards.
 * The estimate page sets noindex,follow, and listSitemapEstimates() omits them.
 * No 404s and no redirects.
 *
 * Rechecked against Search Console (sc-domain:builditcost.com, Sep 15–Dec 14, 2026,
 * dataState all) before this list shipped: none of these slugs had an impression.
 */
export const NOINDEX_ESTIMATE_SLUGS = [
  "deck-boards-168-sq-ft-mid-range-bend-or-e1k03",
  "deck-boards-192-sq-ft-mid-range-wichita-ks-e1k02",
  "cabinet-doors-27-doors-mid-range-phoenix-az-b5e05",
  "cabinet-doors-29-doors-mid-range-burlington-vt-b5e03",
  "cabinet-doors-26-doors-mid-range-raleigh-nc-b5e02",
  "countertop-replacement-46-sq-ft-mid-range-albuquerque-nm-r4d02",
  "countertop-replacement-71-sq-ft-premium-boston-ma-r4d07",
  "countertop-replacement-46-sq-ft-mid-range-austin-tx-r4d05",
  "countertop-replacement-46-sq-ft-premium-portland-me-r4d04",
  "concrete-slab-144-sq-ft-mid-range-spokane-wa-c2b08",
  "concrete-slab-64-sq-ft-budget-pittsburgh-pa-c2b07",
  "concrete-slab-192-sq-ft-mid-range-sacramento-ca-c2b05",
  "concrete-slab-144-sq-ft-mid-range-nashville-tn-c2b02",
  "concrete-slab-100-sq-ft-budget-austin-tx-c2b01",
  "gutter-replacement-88-lin-ft-mid-range-grand-rapids-mi-g2l02",
  "drywall-install-252-sq-ft-mid-range-reno-nv-d0j03",
  "drywall-install-288-sq-ft-mid-range-columbus-oh-m5s2g",
  "interior-painting-320-sq-ft-mid-range-baltimore-md-n9i02",
  "interior-painting-480-sq-ft-budget-charlotte-nc-l3r8f",
  "flooring-install-320-sq-ft-budget-des-moines-ia-l8h05",
  "flooring-install-360-sq-ft-mid-range-boulder-co-l8h03",
  "flooring-install-288-sq-ft-mid-range-buffalo-ny-l8h02",
  "flooring-install-224-sq-ft-budget-minneapolis-mn-j2p5d",
  "flooring-install-840-sq-ft-premium-phoenix-az-i4n9c",
  "vanity-replacement-mid-range-scottsdale-az-v7g04",
  "vanity-replacement-mid-range-hartford-ct-v7g03",
  "tile-backsplash-38-sq-ft-mid-range-chicago-il-s6f03",
  "tile-backsplash-33-sq-ft-mid-range-houston-tx-s6f02",
  "paver-patio-252-sq-ft-mid-range-salt-lake-city-ut-p3c03",
  "paver-patio-192-sq-ft-mid-range-tampa-fl-p3c02",
  "wood-fence-50-lin-ft-mid-range-boise-id-f1a09",
  "wood-fence-110-lin-ft-premium-denver-co-f1a08",
  "wood-fence-70-lin-ft-mid-range-portland-or-f1a06",
  "wood-fence-160-lin-ft-mid-range-charlotte-nc-f1a05",
  "wood-fence-120-lin-ft-mid-range-dallas-tx-f1a04",
  "wood-fence-80-lin-ft-budget-atlanta-ga-f1a03",
  "wood-fence-60-lin-ft-budget-columbus-oh-f1a01",
  "kitchen-remodel-168-sq-ft-mid-range-austin-tx-b3n8q",
] as const

const NOINDEX_ESTIMATE_SLUG_SET: ReadonlySet<string> = new Set(NOINDEX_ESTIMATE_SLUGS)

export function isNoindexEstimateSlug(slug: string): boolean {
  return NOINDEX_ESTIMATE_SLUG_SET.has(slug)
}

/** Public and indexable in the database, and not on the committed noindex list. */
export function estimateIsSearchIndexed(estimate: { slug: string; visibility: string; indexable: boolean }): boolean {
  return estimate.visibility === "public" && estimate.indexable && !isNoindexEstimateSlug(estimate.slug)
}

/** Drop the committed noindex slugs. Location counts and hub lists do not use this. */
export function sitemapEstimateSlugs<T extends { slug: string }>(rows: T[]): T[] {
  return rows.filter((row) => !isNoindexEstimateSlug(row.slug))
}
