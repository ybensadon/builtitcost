import { connection } from "next/server"
import { identityFromHeaders } from "@/lib/request-identity"
import { dropSession, flagOff, jobFrom, tokenFrom, vizJson } from "@/lib/visualizer/http"
import { defaultDeps, lookupSession, MESSAGES, renderVariant } from "@/lib/visualizer/service"

export const maxDuration = 90

/** POST { job, photoId, materialId, colorId, seed? }: one variant. The client sends one request per variant. */
export async function POST(request: Request) {
  await connection()
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const job = jobFrom(body?.job)
  const off = flagOff(job)
  if (off) return off
  if (!body || !job || typeof body.photoId !== "string" || typeof body.materialId !== "string" || typeof body.colorId !== "string") {
    return vizJson({ error: "Pick a material and a color." }, 400)
  }
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  if (lookup.status === "expired") return dropSession(vizJson({ error: MESSAGES.expired, code: "expired" }, 410), request)
  if (lookup.status === "none") return vizJson({ error: MESSAGES.expired, code: "expired" }, 410)
  const seed = typeof body.seed === "number" && Number.isInteger(body.seed) ? body.seed : undefined
  const result = await renderVariant(
    { session: lookup.session, photoId: body.photoId, materialId: body.materialId, colorId: body.colorId, seed, ipHash: identityFromHeaders(request.headers).ipHash },
    deps,
  )
  if (!result.ok) return vizJson({ error: result.error, code: result.code, previewsLeft: result.previewsLeft }, result.status)
  return vizJson({ render: result.render, previewsLeft: result.previewsLeft })
}
