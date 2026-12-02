import { prisma } from "@/lib/db"
import { photoOwnerHash } from "@/lib/photos/owner"
import { photoStorage } from "@/lib/photos/storage"

export type PhotoStatus = "pending" | "approved" | "flagged"

export interface PhotoViewer {
  /** Presented a valid admin bearer token (API) or admin cookie (review UI). */
  admin: boolean
  /** The viewer's bic_photo_session value, when they have one. */
  ownerToken?: string
}

export function photoStatusOf(value: string): PhotoStatus {
  return value === "approved" || value === "flagged" ? value : "pending"
}

/**
 * Who may load a photo's bytes. Approved photos are shown on public pages, so anyone may.
 * Anything else (pending, flagged) loads only for the session that uploaded it, or an admin.
 * Photos saved before sessions existed have no owner, so only an admin can open them while unapproved.
 */
export function canViewPhoto(row: { status: string; ownerTokenHash: string | null }, viewer: PhotoViewer): boolean {
  if (row.status === "approved") return true
  if (viewer.admin) return true
  if (!row.ownerTokenHash || !viewer.ownerToken) return false
  return row.ownerTokenHash === photoOwnerHash(viewer.ownerToken)
}

/** 404 for a missing photo and for one the viewer may not see, so the two cannot be told apart. */
export async function servePhoto(id: string, viewer: PhotoViewer): Promise<Response> {
  if (!/^[a-z0-9]+$/i.test(id)) return new Response("Not found", { status: 404 })
  const row = await prisma.projectPhoto.findUnique({ where: { id } })
  if (!row || !canViewPhoto(row, viewer)) return new Response("Not found", { status: 404 })
  const stored = await photoStorage().get(row.storageKey)
  if (!stored) return new Response("Not found", { status: 404 })
  return new Response(new Uint8Array(stored.body), {
    headers: {
      "Content-Type": row.contentType,
      "Cache-Control": row.status === "approved" ? "public, max-age=3600" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(row.status === "approved" ? {} : { "X-Robots-Tag": "noindex" }),
    },
  })
}
