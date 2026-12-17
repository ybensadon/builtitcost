/**
 * Render provider interface (DESIGN 11.8, vendor-neutral). Two implementations:
 * - "openai": OpenAI image edits (model from VISUALIZER_OPENAI_MODEL, default gpt-image-1) with the fixed prompt
 *   template; the model's own region prompt stands in for a separate segmentation mask. Uses OPENAI_API_KEY.
 * - "mock": local tint of the target area with sharp. No network, no cost. Local dev and tests only.
 * Failures are typed so the caller can refund the quota (failures are never charged).
 */
import sharp from "sharp"
import type { JobId } from "@/lib/estimator/ui"
import { RENDER_TIMEOUT_MS, providerName, type ProviderName } from "./config"
import { VIZ_OPTIONS } from "./options"

export interface RenderRequest {
  job: JobId
  image: Buffer
  width: number
  height: number
  prompt: string
  materialId: string
  colorId: string
  seed: number
}

export type RenderOutcome =
  | { ok: true; image: Buffer }
  | { ok: false; code: "bad_photo" | "unsafe" | "failed" | "busy" }

export interface VisualizerProvider {
  name: ProviderName
  render(req: RenderRequest, signal?: AbortSignal): Promise<RenderOutcome>
}

export function mockProvider(): VisualizerProvider {
  return {
    name: "mock",
    async render(req) {
      const color = VIZ_OPTIONS[req.job].colors.find((c) => c.id === req.colorId)?.hex ?? "#777777"
      const { width, height } = req
      // Tint the band where the surface usually sits: the top of a street photo for roofs, the floor band for floors.
      const band =
        req.job === "roofing" ? { top: 0, h: Math.round(height * 0.5) } : req.job === "flooring" ? { top: Math.round(height * 0.58), h: height - Math.round(height * 0.58) } : req.materialId === "ceiling" ? { top: 0, h: Math.round(height * 0.22) } : { top: Math.round(height * 0.18), h: Math.round(height * 0.5) }
      const overlay = await sharp({ create: { width, height: band.h, channels: 4, background: color } }).png().toBuffer()
      const image = await sharp(req.image)
        .composite([{ input: overlay, top: band.top, left: 0, blend: "soft-light" }, { input: overlay, top: band.top, left: 0, blend: "multiply" }])
        .jpeg({ quality: 86 })
        .toBuffer()
      return { ok: true, image }
    },
  }
}

export function openAiProvider(env: Record<string, string | undefined> = process.env, fetchImpl: typeof fetch = fetch): VisualizerProvider {
  return {
    name: "openai",
    async render(req, signal) {
      const key = env.OPENAI_API_KEY?.trim()
      if (!key) return { ok: false, code: "busy" }
      const form = new FormData()
      form.append("model", env.VISUALIZER_OPENAI_MODEL?.trim() || "gpt-image-1")
      form.append("prompt", req.prompt)
      form.append("n", "1")
      form.append("size", req.width >= req.height ? "1536x1024" : "1024x1536")
      form.append("image", new Blob([new Uint8Array(req.image)], { type: "image/jpeg" }), "photo.jpg")
      const timeout = AbortSignal.timeout(RENDER_TIMEOUT_MS)
      let res: Response
      try {
        res = await fetchImpl("https://api.openai.com/v1/images/edits", {
          method: "POST",
          headers: { Authorization: "Bearer " + key },
          body: form,
          signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        })
      } catch {
        return { ok: false, code: "failed" }
      }
      if (res.status === 429 || res.status >= 500) return { ok: false, code: "busy" }
      if (res.status === 400) {
        const text = await res.text().catch(() => "")
        // Moderation refusals come back as 400 with a safety code; everything else counts as a failed render.
        return { ok: false, code: /safety|moderation/i.test(text) ? "unsafe" : "failed" }
      }
      if (!res.ok) return { ok: false, code: "failed" }
      const json = (await res.json().catch(() => null)) as { data?: { b64_json?: string }[] } | null
      const b64 = json?.data?.[0]?.b64_json
      if (!b64) return { ok: false, code: "failed" }
      return { ok: true, image: Buffer.from(b64, "base64") }
    },
  }
}

export function visualizerProvider(): VisualizerProvider | null {
  const name = providerName()
  if (name === "openai") return openAiProvider()
  if (name === "mock") return mockProvider()
  return null
}
