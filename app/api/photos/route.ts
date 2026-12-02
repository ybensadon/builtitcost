import { prisma } from "@/lib/db"
import { photoOwnerHash } from "@/lib/photos/owner"
import { assertPhotoFile, MAX_PHOTOS, processPhoto } from "@/lib/photos/process"
import { ensurePhotoSession } from "@/lib/photos/session"
import { photoStorage } from "@/lib/photos/storage"
import { RATE_LIMIT_MESSAGE, takeRate } from "@/lib/rate-limit"
import { identityFromHeaders } from "@/lib/request-identity"

const KINDS = new Set(["photo", "sketch", "tape", "plan"])

export async function POST(request: Request) {
  const form = await request.formData()
  const kindRaw = String(form.get("kind") || "photo")
  const kind = KINDS.has(kindRaw) ? kindRaw : "photo"
  const files = form.getAll("files").filter((item): item is File => item instanceof File)
  if (files.length === 0) {
    return Response.json({ error: "Choose at least one photo." }, { status: 400 })
  }
  if (files.length > MAX_PHOTOS) {
    return Response.json({ error: `Upload up to ${MAX_PHOTOS} photos at a time.` }, { status: 400 })
  }

  const identity = identityFromHeaders(request.headers)
  const rate = await takeRate("photoUpload", [identity.ipHash], files.length)
  if (!rate.ok) {
    return Response.json(
      { error: RATE_LIMIT_MESSAGE },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    )
  }

  const saved: { id: string; kind: string; width: number; height: number }[] = []
  try {
    const session = await ensurePhotoSession()
    const ownerTokenHash = photoOwnerHash(session)
    for (const file of files) {
      assertPhotoFile(file.type || "application/octet-stream", file.size)
      const processed = await processPhoto(Buffer.from(await file.arrayBuffer()))
      const row = await prisma.projectPhoto.create({
        data: {
          storageKey: "pending",
          contentType: processed.contentType,
          byteSize: processed.body.length,
          width: processed.width,
          height: processed.height,
          kind,
          ownerTokenHash,
        },
      })
      const storageKey = `${row.id}.jpg`
      try {
        await photoStorage().put(storageKey, processed.body, processed.contentType)
      } catch (error) {
        await prisma.projectPhoto.delete({ where: { id: row.id } }).catch(() => undefined)
        throw error
      }
      await prisma.projectPhoto.update({ where: { id: row.id }, data: { storageKey } })
      saved.push({ id: row.id, kind, width: processed.width, height: processed.height })
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "The photo could not be saved."
    return Response.json({ error: message }, { status: 400 })
  }

  return Response.json({ photos: saved })
}
