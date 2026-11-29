import { VISION_INSTRUCTIONS } from "@/lib/vision/apply"
import { parseAnalysisJson, type PhotoAnalysis } from "@/lib/vision/schema"

export interface VisionImage {
  mediaType: "image/jpeg" | "image/png" | "image/webp"
  base64: string
}

export interface VisionProvider {
  id: "openai" | "anthropic"
  analyze(images: VisionImage[]): Promise<PhotoAnalysis>
}

export function visionStatus(): { configured: boolean; provider: "openai" | "anthropic" | null } {
  const choice = process.env.AI_VISION_PROVIDER?.trim().toLowerCase()
  const openai = Boolean(process.env.OPENAI_API_KEY?.trim())
  const anthropic = Boolean(process.env.ANTHROPIC_API_KEY?.trim())
  if (choice === "openai" && openai) return { configured: true, provider: "openai" }
  if (choice === "anthropic" && anthropic) return { configured: true, provider: "anthropic" }
  if (choice === "openai" || choice === "anthropic") return { configured: false, provider: null }
  if (openai) return { configured: true, provider: "openai" }
  if (anthropic) return { configured: true, provider: "anthropic" }
  return { configured: false, provider: null }
}

export async function analyzeWithProvider(images: VisionImage[]): Promise<PhotoAnalysis> {
  const status = visionStatus()
  if (!status.configured || !status.provider) {
    throw new Error("AI analysis is not configured.")
  }
  const raw = status.provider === "openai" ? await openAiVision(images) : await anthropicVision(images)
  return parseAnalysisJson(raw)
}

async function openAiVision(images: VisionImage[]): Promise<string> {
  const key = process.env.OPENAI_API_KEY?.trim()
  if (!key) throw new Error("OPENAI_API_KEY is not set.")
  const model = process.env.OPENAI_VISION_MODEL?.trim() || "gpt-4o"
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: VISION_INSTRUCTIONS },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze these project photos and return the JSON object." },
            ...images.map((image) => ({
              type: "image_url",
              image_url: { url: `data:${image.mediaType};base64,${image.base64}` },
            })),
          ],
        },
      ],
    }),
  })
  if (!response.ok) throw new Error(`OpenAI vision request failed (${response.status}).`)
  const body = (await response.json()) as { choices?: { message?: { content?: string } }[] }
  const content = body.choices?.[0]?.message?.content
  if (!content) throw new Error("OpenAI returned an empty analysis.")
  return content
}

async function anthropicVision(images: VisionImage[]): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY?.trim()
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set.")
  const model = process.env.ANTHROPIC_VISION_MODEL?.trim() || "claude-sonnet-4-5"
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      max_tokens: 2500,
      messages: [
        {
          role: "user",
          content: [
            ...images.map((image) => ({
              type: "image",
              source: { type: "base64", media_type: image.mediaType, data: image.base64 },
            })),
            { type: "text", text: `${VISION_INSTRUCTIONS}\n\nAnalyze these project photos and return only the JSON object.` },
          ],
        },
      ],
    }),
  })
  if (!response.ok) throw new Error(`Anthropic vision request failed (${response.status}).`)
  const body = (await response.json()) as { content?: { type: string; text?: string }[] }
  const text = body.content?.find((part) => part.type === "text")?.text
  if (!text) throw new Error("Anthropic returned an empty analysis.")
  return text
}
