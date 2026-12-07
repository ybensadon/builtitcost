/**
 * Real "last changed" dates for pages that are not database rows. A date moves
 * only when the numbers or text on those pages change.
 */
export const GUIDE_DATE_FALLBACK = "November 30, 2026"

/** Project head pages (/deck-building-cost and the rest). Fence labor and quartz pricing changed on this date. */
export const PROJECT_PAGES_UPDATED = "December 1, 2026"

/** Calculators and the resale tools. */
export const TOOLS_UPDATED = "November 30, 2026"

/** The five calculators added on this date (lumber, roofing, stairs, asphalt, siding). */
export const NEW_TOOLS_UPDATED = "December 6, 2026"

/** Homepage title and description, and the /tools title, H1, and order, changed on this date. */
export const HOME_AND_TOOLS_INDEX_UPDATED = "December 6, 2026"

/** Static pages added or rewritten in the December 1 audit. */
export const SITE_PAGES_UPDATED = "December 1, 2026"

/** "November 30, 2026" to "2026-11-30". Falls back to the input when it cannot be read. */
export function toIsoDate(display: string): string {
  const parsed = new Date(`${display} 12:00:00 UTC`)
  if (Number.isNaN(parsed.getTime())) return display
  return parsed.toISOString().slice(0, 10)
}

export function formatDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
}
