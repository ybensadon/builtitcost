import { prisma } from "@/lib/db"
import { canDeletePhoto } from "@/lib/photos/owner"
import { photoStorage } from "@/lib/photos/storage"

export async function removeOwnedPhoto(id: string, token: string | undefined): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!/^[a-z0-9]+$/i.test(id)) return { status: 404, body: { error: "That photo is already gone." } }
  const row = await prisma.projectPhoto.findUnique({ where: { id } })
  if (!row) return { status: 404, body: { error: "That photo is already gone." } }
  if (!canDeletePhoto(row.ownerTokenHash, token, id)) {
    return { status: 403, body: { error: "You can only delete a photo you uploaded." } }
  }
  let storage: "removed" | "already-missing"
  try {
    storage = await photoStorage().delete(row.storageKey)
  } catch (error) {
    const message = error instanceof Error ? error.message : "The photo could not be deleted."
    return { status: 502, body: { error: message } }
  }
  await prisma.projectPhoto.delete({ where: { id } }).catch(() => undefined)
  return { status: 200, body: { deleted: true, storage } }
}

/**
 * Removes a photo's file from storage, then its row. Used by reviewers, so no ownership check.
 * If the file cannot be removed the row is kept, so the photo can be retried instead of orphaned.
 */
export async function removePhotoAsAdmin(id: string): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!/^[a-z0-9]+$/i.test(id)) return { status: 404, body: { error: "That photo is already gone." } }
  const row = await prisma.projectPhoto.findUnique({ where: { id } })
  if (!row) return { status: 404, body: { error: "That photo is already gone." } }
  let storage: "removed" | "already-missing"
  try {
    storage = await photoStorage().delete(row.storageKey)
  } catch (error) {
    const message = error instanceof Error ? error.message : "The photo could not be deleted."
    return { status: 502, body: { error: message } }
  }
  await prisma.projectPhoto.delete({ where: { id } }).catch(() => undefined)
  return { status: 200, body: { deleted: true, storage } }
}
