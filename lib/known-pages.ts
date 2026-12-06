import { getGuide } from "@/data/resources"
import { getTool } from "@/data/resources/tools"

/** Nested routes under /guides that are real pages, not guide articles. */
const GUIDE_PAGES = new Set(["glossary", "checklists"])

/** Nested routes under /tools that are real pages, not calculators in toolList. */
const TOOL_PAGES = new Set(["financing-calculator", "remodel-roi"])

export function isKnownGuideSlug(slug: string): boolean {
  return GUIDE_PAGES.has(slug) || getGuide(slug) != null
}

export function isKnownToolSlug(slug: string): boolean {
  return TOOL_PAGES.has(slug) || getTool(slug) != null
}

const TTL_MS = 60_000
let locationCache: { at: number; slugs: Set<string> } | null = null
const estimateCache = new Map<string, { at: number; exists: boolean }>()

export function clearKnownPageCaches(): void {
  locationCache = null
  estimateCache.clear()
}

export async function locationExists(slug: string, origin: string): Promise<boolean | null> {
  const now = Date.now()
  if (!locationCache || now - locationCache.at > TTL_MS) {
    try {
      const response = await fetch(`${origin}/api/slug-exists?kind=locations`, { cache: "no-store" })
      if (!response.ok) return null
      const body = (await response.json()) as { slugs?: string[] }
      locationCache = { at: now, slugs: new Set(body.slugs ?? []) }
    } catch {
      return null
    }
  }
  return locationCache.slugs.has(slug)
}

export async function estimateExists(slug: string, origin: string): Promise<boolean | null> {
  const now = Date.now()
  const cached = estimateCache.get(slug)
  if (cached && now - cached.at <= TTL_MS) return cached.exists
  try {
    const response = await fetch(`${origin}/api/slug-exists?kind=estimate&slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
    if (!response.ok) return null
    const body = (await response.json()) as { exists?: boolean }
    const exists = Boolean(body.exists)
    estimateCache.set(slug, { at: now, exists })
    return exists
  } catch {
    return null
  }
}
