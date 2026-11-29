import type { EstimateInput } from "@/lib/types"

const KEY = "builditcost.draft.v1"

export function loadDraft(): EstimateInput | null {
  if (typeof window === "undefined") return null
  const raw = window.localStorage.getItem(KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as EstimateInput
    if (!parsed || typeof parsed !== "object" || !parsed.projectType) return null
    return {
      ...parsed,
      sharePhotos: Boolean(parsed.sharePhotos),
      photoIds: Array.isArray(parsed.photoIds) ? parsed.photoIds : [],
    }
  } catch {
    return null
  }
}

export function saveDraft(input: EstimateInput) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(input))
}

export function clearDraft() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(KEY)
}
