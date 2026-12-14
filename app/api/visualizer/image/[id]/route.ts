import { connection } from "next/server"
import { stampDownload } from "@/lib/visualizer/image"
import { dropSession, flagOff, tokenFrom, vizJson, VIZ_HEADERS } from "@/lib/visualizer/http"
import { defaultDeps, deletePhoto, lookupSession, readImage } from "@/lib/visualizer/service"

/**
 * GET an image of this browser's session. Served only to the session that made it (the HttpOnly cookie), never
 * cached, never indexed; 410 Gone after expiry. ?download=1 returns the JPEG with the faint "AI preview" mark.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/visualizer/image/[id]">) {
  await connection()
  const off = flagOff()
  if (off) return off
  const { id } = await ctx.params
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  const read = await readImage(lookup, id, deps)
  if (read.status === 410) return dropSession(new Response("Gone", { status: 410, headers: VIZ_HEADERS }), request)
  if (read.status === 404) return new Response("Not found", { status: 404, headers: VIZ_HEADERS })
  const download = new URL(request.url).searchParams.get("download") === "1"
  const body = download ? await stampDownload(read.body) : read.body
  const name = (read.image.kind === "render" ? "ai-preview-" + (read.image.label || "preview") : "photo").toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return new Response(new Uint8Array(body), {
    status: 200,
    headers: {
      ...VIZ_HEADERS,
      "Content-Type": "image/jpeg",
      "Content-Length": String(body.length),
      ...(download ? { "Content-Disposition": 'attachment; filename="' + name + '.jpg"' } : {}),
    },
  })
}

/** DELETE a photo (and its previews) from this session. */
export async function DELETE(request: Request, ctx: RouteContext<"/api/visualizer/image/[id]">) {
  await connection()
  const off = flagOff()
  if (off) return off
  const { id } = await ctx.params
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  if (lookup.status !== "live") return vizJson({ error: "Not found" }, lookup.status === "expired" ? 410 : 404)
  const ok = await deletePhoto(lookup.session, id, deps)
  return vizJson({ ok }, ok ? 200 : 404)
}
