import { prisma } from "@/lib/db"
import { removeOwnedPhoto } from "@/lib/photos/remove"
import { photoSessionToken } from "@/lib/photos/session"
import { photoStorage } from "@/lib/photos/storage"

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!/^[a-z0-9]+$/i.test(id)) return new Response("Not found", { status: 404 })
  const row = await prisma.projectPhoto.findUnique({ where: { id } })
  if (!row) return new Response("Not found", { status: 404 })
  const stored = await photoStorage().get(row.storageKey)
  if (!stored) return new Response("Not found", { status: 404 })
  return new Response(new Uint8Array(stored.body), {
    headers: {
      "Content-Type": row.contentType,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  })
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const token = await photoSessionToken()
  const result = await removeOwnedPhoto(id, token)
  return Response.json(result.body, { status: result.status })
}
