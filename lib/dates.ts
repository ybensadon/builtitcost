/**
 * Real "last changed" dates for pages that are not database rows. A date moves
 * only when the numbers or text on those pages change.
 */
export const GUIDE_DATE_FALLBACK = "November 30, 2026"

/** Project head pages (/deck-building-cost and the rest). Fence labor and quartz pricing changed on this date. */
export const PROJECT_PAGES_UPDATED = "December 1, 2026"

/** Calculators and the resale tools. */
export const TOOLS_UPDATED = "November 30, 2026"

/**
 * Calculator linking pass: homepage Calculators section, related-calculator blocks, breadcrumbs, and
 * schema on every tool page, and new calculator links on the cost pages listed in LINKED_PROJECT_PAGES.
 * Bump this one date to re-ping all of them through IndexNow when the pass ships on a later day.
 */
export const CALCULATOR_LINKS_UPDATED = "December 6, 2026"

/** The calculators added on this date (lumber, roofing, stairs, asphalt, siding, soil). Kept for the record. */
export const NEW_TOOLS_UPDATED = "December 6, 2026"

/** Homepage and /tools index: title, description, order, and the calculator link lists. */
export const HOME_AND_TOOLS_INDEX_UPDATED = CALCULATOR_LINKS_UPDATED

/**
 * Cost pages whose calculator links changed in the linking pass. They carry CALCULATOR_LINKS_UPDATED.
 * Kitchen, counters, and cabinets link the kitchen remodel cost calculator; the kitchen page also has a new title and description.
 */
export const LINKED_PROJECT_PAGES: readonly string[] = ["patio", "retaining", "kitchen", "counters", "cabinets"]

/** Cost pages rewritten on December 14, 2026. */
const DECEMBER_14_PAGES = ["laundry", "concrete", "retaining", "drywall"]

/** Display date for a project cost page. */
export function projectPageUpdated(type: string): string {
  if (DECEMBER_14_PAGES.includes(type)) return "December 14, 2026"
  return LINKED_PROJECT_PAGES.includes(type) ? CALCULATOR_LINKS_UPDATED : PROJECT_PAGES_UPDATED
}

/** Static pages added or rewritten in the December 1 audit. */
export const SITE_PAGES_UPDATED = "December 1, 2026"

/**
 * First-publish dates for pages added or refreshed in this content pass.
 * The pending created-date file `data/page-dates.ts` is the source of truth when present.
 */
export const CONTENT_PAGE_CREATED: Readonly<Record<string, string>> = {
  "/guides/concrete-cost-per-yard": "2026-11-30",
  "/guides/what-to-look-for-in-a-retaining-wall-quote": "2026-12-31",
}

/** "November 30, 2026" to "2026-11-30". Falls back to the input when it cannot be read. */
export function toIsoDate(display: string): string {
  const parsed = new Date(`${display} 12:00:00 UTC`)
  if (Number.isNaN(parsed.getTime())) return display
  return parsed.toISOString().slice(0, 10)
}

export function formatDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
}
