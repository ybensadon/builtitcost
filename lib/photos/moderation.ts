/**
 * Photo moderation hook. No vendor is built in.
 *
 * Set PHOTO_MODERATION_URL (and optionally PHOTO_MODERATION_KEY) to an endpoint that accepts
 *   POST { "mediaType": "image/jpeg", "base64": "..." }
 * with `Authorization: Bearer <key>` when a key is set, and answers
 *   { "flagged": boolean, "categories"?: string[] }
 * Flagged means sexual, violent, or graphic content.
 *
 * With no endpoint configured, nothing can be verified, so uploaded photos are never made public.
 */
import { prisma } from "@/lib/db"
import { photoStorage } from "@/lib/photos/storage"

export type ModerationOutcome =
  | { status: "not-configured" }
  | { status: "passed" }
  | { status: "flagged"; categories: string[] }
  | { status: "error" }

export function moderationConfigured(): boolean {
  return Boolean(process.env.PHOTO_MODERATION_URL?.trim())
}

export async function moderateImage(body: Buffer, mediaType: string): Promise<ModerationOutcome> {
  const url = process.env.PHOTO_MODERATION_URL?.trim()
  if (!url) return { status: "not-configured" }
  try {
    const key = process.env.PHOTO_MODERATION_KEY?.trim()
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ mediaType, base64: body.toString("base64") }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) return { status: "error" }
    const result = (await response.json()) as { flagged?: unknown; categories?: unknown }
    if (typeof result.flagged !== "boolean") return { status: "error" }
    if (result.flagged) {
      const categories = Array.isArray(result.categories) ? result.categories.filter((c): c is string => typeof c === "string") : []
      return { status: "flagged", categories }
    }
    return { status: "passed" }
  } catch {
    return { status: "error" }
  }
}

export interface PhotoVerdict {
  /** Photos may be shown on the public page. */
  allowPublic: boolean
  flagged: boolean
  note: string
}

/** Decide whether the photos attached to a publish may be shared. Any doubt keeps them private. */
export async function moderatePhotoIds(ids: string[]): Promise<PhotoVerdict> {
  if (ids.length === 0) return { allowPublic: false, flagged: false, note: "no_photos" }
  if (!moderationConfigured()) return { allowPublic: false, flagged: false, note: "no_provider" }
  let flagged = false
  for (const id of ids) {
    const row = await prisma.projectPhoto.findUnique({ where: { id } })
    const stored = row ? await photoStorage().get(row.storageKey) : null
    if (!row || !stored) return { allowPublic: false, flagged, note: "unreadable" }
    const outcome = await moderateImage(stored.body, row.contentType)
    if (outcome.status === "flagged") {
      flagged = true
      console.warn(`photo ${id} flagged by moderation: ${outcome.categories.join(",") || "unspecified"}`)
    } else if (outcome.status !== "passed") {
      return { allowPublic: false, flagged, note: "moderation_unavailable" }
    }
  }
  return { allowPublic: !flagged, flagged, note: flagged ? "flagged" : "passed" }
}
