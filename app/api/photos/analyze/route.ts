import { z } from "zod"
import { prisma } from "@/lib/db"
import { photoStorage } from "@/lib/photos/storage"
import { RATE_LIMIT_MESSAGE, takeRate } from "@/lib/rate-limit"
import { identityFromHeaders } from "@/lib/request-identity"
import { analyzeWithProvider, visionStatus, type VisionImage } from "@/lib/vision/provider"

const bodySchema = z.object({
  photoIds: z.array(z.string().min(1).max(80)).min(1).max(6),
})

export async function POST(request: Request) {
  const status = visionStatus()
  if (!status.configured) {
    return Response.json({
      configured: false,
      message: "AI analysis is not configured. Add an OpenAI or Anthropic API key to read photos. You can still enter the project by hand.",
    })
  }
  let payload: z.infer<typeof bodySchema>
  try {
    payload = bodySchema.parse(await request.json())
  } catch {
    return Response.json({ error: "Choose the photos to analyze." }, { status: 400 })
  }

  const identity = identityFromHeaders(request.headers)
  const rate = await takeRate("photoAnalyze", [identity.ipHash])
  if (!rate.ok) {
    return Response.json(
      { error: RATE_LIMIT_MESSAGE },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    )
  }

  const images: VisionImage[] = []
  for (const id of payload.photoIds) {
    const row = await prisma.projectPhoto.findUnique({ where: { id } })
    if (!row) continue
    const stored = await photoStorage().get(row.storageKey)
    if (!stored) continue
    images.push({ mediaType: "image/jpeg", base64: stored.body.toString("base64") })
  }
  if (images.length === 0) {
    return Response.json({ error: "Those photos could not be read." }, { status: 400 })
  }

  try {
    const analysis = await analyzeWithProvider(images)
    return Response.json({ configured: true, provider: status.provider, analysis })
  } catch (error) {
    const message = error instanceof Error ? error.message : "The photos could not be analyzed."
    return Response.json({ error: message }, { status: 502 })
  }
}
