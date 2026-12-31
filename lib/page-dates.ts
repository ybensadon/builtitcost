import { PAGE_CREATED } from "@/data/page-dates"
import { formatDisplayDate, toIsoDate } from "@/lib/dates"

/** YYYY-MM-DD from an ISO timestamp or a display date such as "December 1, 2026". */
export function isoDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  return toIsoDate(value)
}

/** First-publish date for an indexable path. Throws when the path is missing from page-dates. */
export function pageCreatedIso(path: string): string {
  const iso = PAGE_CREATED[path]
  if (!iso) throw new Error(`Missing created date for ${path}`)
  return iso
}

export function createdLabel(iso: string): string {
  return `Created ${formatDisplayDate(isoDate(iso))}`
}
