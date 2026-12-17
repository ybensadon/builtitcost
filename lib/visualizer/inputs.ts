/**
 * Saved estimate inputs (DESIGN 11.9): the visitor's own entries, stored with the session and deleted with it.
 * Only the estimator's URL keys are kept, as short strings, so nothing else can ride along.
 */
import type { JobCatalog } from "@/lib/estimator/jobs"
import { initialState, shareParams, urlHasInputs, type UiState } from "@/lib/estimator/ui"

const KEYS = ["size", "rooms", "mat", "type", "zip", "city", "state", "tearOff", "decking", "removal", "subfloor", "scope", "highCeilings"]

export function sanitizeInputs(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const out: Record<string, string> = {}
  for (const key of KEYS) {
    const v = (value as Record<string, unknown>)[key]
    if (typeof v === "string" && v.length > 0 && v.length <= 600) out[key] = v
  }
  return out
}

export function inputsFromState(state: UiState, catalog: Pick<JobCatalog, "defaultOption" | "details">): Record<string, string> {
  return Object.fromEntries(shareParams(state, catalog).entries())
}

/** Saved inputs for a job, as UI state, only when the URL carries none (the URL wins) and a size was saved. */
export function restoredState(
  job: UiState["job"],
  catalog: JobCatalog,
  saved: Record<string, unknown> | null | undefined,
  urlParams: Record<string, string | string[] | undefined>,
): UiState | null {
  if (urlHasInputs(urlParams)) return null
  const mine = sanitizeInputs(saved?.[job])
  if (!mine || !urlHasInputs(mine)) return null
  const state = initialState(job, catalog, mine)
  return state.sizeText ? { ...state, sizeSource: "saved" } : null
}
