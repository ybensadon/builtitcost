/**
 * First-publish dates (YYYY-MM-DD) for indexable content pages.
 * New pages use the ship date. Refreshes keep the original created date.
 * Visible "Created" lines are rendered by the pending created-date change;
 * this file records the dates so that change can read them either way.
 */
export const PAGE_CREATED: Readonly<Record<string, string>> = {
  "/guides/concrete-cost-per-yard": "2026-11-30",
  "/guides/what-to-look-for-in-a-retaining-wall-quote": "2026-12-31",
}

export function pageCreated(path: string): string | undefined {
  return PAGE_CREATED[path]
}
