/**
 * Slugs that answer 410 Gone. The list is read by proxy.ts through /api/gone and cached for a minute.
 */
let cache: { at: number; slugs: Set<string> } | null = null
const TTL_MS = 60_000

export function clearGoneCache(): void {
  cache = null
}

export async function isGone(slug: string, origin: string): Promise<boolean> {
  const now = Date.now()
  if (!cache || now - cache.at > TTL_MS) {
    try {
      const response = await fetch(`${origin}/api/gone`, { cache: "no-store" })
      if (!response.ok) return false
      const body = (await response.json()) as { slugs?: string[] }
      cache = { at: now, slugs: new Set(body.slugs ?? []) }
    } catch {
      return false
    }
  }
  return cache.slugs.has(slug)
}
