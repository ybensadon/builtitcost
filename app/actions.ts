"use server"

import { updateTag } from "next/cache"
import { buildFaq, buildMetaDescription, buildNarrative, buildSlug, buildTitle, locationSlug } from "@/lib/content"
import { computeEstimate } from "@/lib/estimate"
import { prisma } from "@/lib/db"
import { regionById } from "@/lib/regions"
import { cleanInput, estimateInputSchema } from "@/lib/schema"
import { z } from "zod"
import type { EstimateLine } from "@/lib/types"

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"

function shortId(): string {
  const bytes = new Uint8Array(5)
  crypto.getRandomValues(bytes)
  return [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join("")
}

export async function publishEstimate(
  raw: unknown,
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  const parsed = estimateInputSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: "The estimate could not be read. Check the room size and try again." }
  }
  const input = cleanInput(parsed.data)
  const region = regionById(input.regionId)
  input.regionId = region.id
  const estimate = computeEstimate(input)
  if (estimate.floorArea < 1 || estimate.lines.length === 0) {
    return { ok: false, error: "Add a room size before publishing." }
  }

  const lines: EstimateLine[] = estimate.lines.map((line) => ({ ...line, alternatives: [] }))
  const faq = buildFaq(input, estimate)
  const title = buildTitle(input, estimate.floorArea)
  const metaDescription = buildMetaDescription(input, estimate)

  for (let attempt = 0; attempt < 5; attempt++) {
    const id = shortId()
    const slug = buildSlug(input, estimate.floorArea, id)
    try {
      await prisma.estimate.create({
        data: {
          shortId: id,
          slug,
          projectType: input.projectType,
          tier: input.tier,
          title,
          metaDescription,
          narrative: buildNarrative(input, estimate, id),
          city: input.city,
          state: input.state,
          locationSlug: locationSlug(input.city, input.state),
          regionId: region.id,
          regionLabel: region.label,
          zip: input.zip,
          floorArea: estimate.floorArea,
          materialTotal: estimate.materialTotal,
          laborLow: estimate.laborLow,
          laborHigh: estimate.laborHigh,
          laborBasis: estimate.laborBasis,
          multiplier: estimate.multiplier,
          indexable: estimate.indexable,
          noindexReason: estimate.noindexReason,
          inputJson: JSON.stringify(input),
          linesJson: JSON.stringify(lines),
          faqJson: JSON.stringify(faq),
        },
      })
      updateTag("estimates")
      updateTag(`estimate:${slug}`)
      return { ok: true, slug }
    } catch (error) {
      const message = error instanceof Error ? error.message : ""
      if (message.includes("Unique constraint") && attempt < 4) continue
      console.error(error)
      return {
        ok: false,
        error: "The estimate could not be saved. If this is a new checkout, run npm run db:setup and try again.",
      }
    }
  }
  return { ok: false, error: "Could not reserve a page address. Try publishing once more." }
}

const quoteSchema = z.object({
  estimateSlug: z.string().min(1).max(180),
  projectType: z.string().min(1).max(40),
  zip: z.string().max(10),
  city: z.string().max(60),
  state: z.string().max(30),
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().max(30).optional().default(""),
  message: z.string().trim().max(1000).optional().default(""),
})

export async function submitQuoteRequest(raw: {
  estimateSlug: string
  projectType: string
  zip: string
  city: string
  state: string
  name: string
  email: string
  phone: string
  message: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = quoteSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: "Enter your name and a valid email. The request was not saved." }
  }
  try {
    await prisma.quoteRequest.create({
      data: {
        estimateSlug: parsed.data.estimateSlug,
        projectType: parsed.data.projectType,
        zip: parsed.data.zip,
        city: parsed.data.city,
        state: parsed.data.state,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        message: parsed.data.message,
      },
    })
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, error: "The request could not be saved. If this is a new checkout, run npm run db:setup." }
  }
}
