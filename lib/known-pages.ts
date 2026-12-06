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
const MAX_NEGATIVE = 512

type Snapshot = { at: number; slugs: Set<string> }
type Kind = "estimate" | "location"
type KeepAlive = (promise: Promise<unknown>) => void

let estimateSnapshot: Snapshot | null = null
let locationSnapshot: Snapshot | null = null
let estimateFlight: Promise<Set<string> | null> | null = null
let locationFlight: Promise<Set<string> | null> | null = null
const negatives = new Map<string, number>()

export function clearKnownPageCaches(): void {
  estimateSnapshot = null
  locationSnapshot = null
  estimateFlight = null
  locationFlight = null
  negatives.clear()
}

function negativeKey(kind: Kind, slug: string): string {
  return `${kind}\0${slug}`
}

function isNegative(kind: Kind, slug: string, now: number): boolean {
  const key = negativeKey(kind, slug)
  const at = negatives.get(key)
  if (at == null) return false
  if (now - at > TTL_MS) {
    negatives.delete(key)
    return false
  }
  return true
}

function markNegative(kind: Kind, slug: string, now: number): void {
  const key = negativeKey(kind, slug)
  if (!negatives.has(key) && negatives.size >= MAX_NEGATIVE) {
    const oldest = negatives.keys().next().value
    if (oldest) negatives.delete(oldest)
  }
  negatives.delete(key)
  negatives.set(key, now)
}

/**
 * One snapshot for the whole process, refreshed in the background after a minute.
 * A slug already in the snapshot is answered from memory so a valid page never
 * waits on a database round trip, and never calls this server over HTTP.
 * A miss is confirmed with one indexed read so a page published after the
 * snapshot still resolves, and an unknown slug is still a 404 on the first hit.
 * A database error returns null and the request passes through.
 */
async function resolveSlug(
  kind: Kind,
  slug: string,
  current: () => Snapshot | null,
  refresh: () => Promise<Set<string> | null>,
  confirm: () => Promise<boolean | null>,
  keepAlive?: KeepAlive,
): Promise<boolean | null> {
  const now = Date.now()
  const snapshot = current()
  const fresh = snapshot != null && now - snapshot.at <= TTL_MS
  if (fresh && snapshot.slugs.has(slug)) return true
  if (isNegative(kind, slug, now)) return false

  if (!fresh) {
    const pending = refresh()
    if (snapshot?.slugs.has(slug)) {
      keepAlive?.(pending)
      return true
    }
    if (!snapshot) {
      const loaded = await pending
      if (!loaded) return null
      if (loaded.has(slug)) return true
    } else {
      keepAlive?.(pending)
    }
  }

  try {
    const confirmed = await confirm()
    if (confirmed === true) {
      current()?.slugs.add(slug)
      negatives.delete(negativeKey(kind, slug))
      return true
    }
    if (confirmed === false) {
      markNegative(kind, slug, Date.now())
      return false
    }
    return null
  } catch {
    return null
  }
}

async function refreshEstimates(): Promise<Set<string> | null> {
  if (!estimateFlight) {
    estimateFlight = (async () => {
      try {
        const { prisma } = await import("@/lib/db")
        const rows = await prisma.estimate.findMany({
          where: { unpublishedAt: null },
          select: { slug: true },
        })
        const slugs = new Set(rows.map((row) => row.slug))
        estimateSnapshot = { at: Date.now(), slugs }
        return slugs
      } catch {
        return null
      } finally {
        estimateFlight = null
      }
    })()
  }
  return estimateFlight
}

async function refreshLocations(): Promise<Set<string> | null> {
  if (!locationFlight) {
    locationFlight = (async () => {
      try {
        const { prisma } = await import("@/lib/db")
        const rows = await prisma.estimate.findMany({
          where: { visibility: "public", indexable: true, unpublishedAt: null, locationSlug: { not: "" } },
          distinct: ["locationSlug"],
          select: { locationSlug: true },
        })
        const slugs = new Set(rows.map((row) => row.locationSlug))
        locationSnapshot = { at: Date.now(), slugs }
        return slugs
      } catch {
        return null
      } finally {
        locationFlight = null
      }
    })()
  }
  return locationFlight
}

export async function estimateExists(slug: string, keepAlive?: KeepAlive): Promise<boolean | null> {
  if (!slug) return false
  return resolveSlug(
    "estimate",
    slug,
    () => estimateSnapshot,
    refreshEstimates,
    async () => {
      const { prisma } = await import("@/lib/db")
      const row = await prisma.estimate.findUnique({ where: { slug }, select: { unpublishedAt: true } })
      if (!row) return false
      return row.unpublishedAt == null
    },
    keepAlive,
  )
}

export async function locationExists(slug: string, keepAlive?: KeepAlive): Promise<boolean | null> {
  if (!slug) return false
  return resolveSlug(
    "location",
    slug,
    () => locationSnapshot,
    refreshLocations,
    async () => {
      const { prisma } = await import("@/lib/db")
      const row = await prisma.estimate.findFirst({
        where: { visibility: "public", indexable: true, unpublishedAt: null, locationSlug: slug },
        select: { id: true },
      })
      return row != null
    },
    keepAlive,
  )
}
