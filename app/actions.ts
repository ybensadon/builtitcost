"use server"

import { updateTag } from "next/cache"
import { buildFaq, buildMetaDescription, buildNarrative, buildSlug, buildTitle, locationSlug } from "@/lib/content"
import { computeEstimate } from "@/lib/estimate"
import { prisma } from "@/lib/db"
import { moderatePhotoIds, recordPhotoVerdict } from "@/lib/photos/moderation"
import { ensurePhotoSession } from "@/lib/photos/session"
import {
  classifySubmission,
  reasonsToString,
  rejectionMessage,
  type ExistingProject,
  type QualityReason,
} from "@/lib/quality"
import { logAbuse, RATE_LIMIT_MESSAGE, takeRate } from "@/lib/rate-limit"
import { requestIdentity, sessionHashOf } from "@/lib/request-identity"
import { regionById } from "@/lib/regions"
import { cleanInput, estimateInputSchema } from "@/lib/schema"
import { z } from "zod"
import type { EstimateInput, EstimateLine } from "@/lib/types"

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"

function shortId(): string {
  const bytes = new Uint8Array(5)
  crypto.getRandomValues(bytes)
  return [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join("")
}

export type PublishResult =
  | { ok: true; slug: string }
  | { ok: false; error: string; status?: 429 }

/** Rows to compare a new submission against: same type and place that are public, plus this submitter's last day. */
async function comparisonRows(input: EstimateInput, ipHash: string, sessionHash: string | null): Promise<ExistingProject[]> {
  const place = locationSlug(input.city, input.state)
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const rows = await prisma.estimate.findMany({
    where: {
      projectType: input.projectType,
      OR: [
        ...(place ? [{ visibility: "public", locationSlug: place }] : [{ visibility: "public", city: "" }]),
        { ipHash, createdAt: { gte: since } },
        ...(sessionHash ? [{ sessionHash, createdAt: { gte: since } }] : []),
      ],
    },
    select: {
      slug: true,
      projectType: true,
      tier: true,
      city: true,
      state: true,
      locationSlug: true,
      materialTotal: true,
      visibility: true,
      source: true,
      ipHash: true,
      sessionHash: true,
      createdAt: true,
      inputJson: true,
    },
    take: 400,
  })
  return rows.map((row) => {
    let stored: Partial<EstimateInput> = {}
    try {
      stored = JSON.parse(row.inputJson) as Partial<EstimateInput>
    } catch {
      /* a row with unreadable input still takes part with zero sizes */
    }
    return {
      slug: row.slug,
      projectType: row.projectType,
      tier: row.tier,
      variant: typeof stored.variant === "string" ? stored.variant : "",
      city: row.city,
      state: row.state,
      locationSlug: row.locationSlug,
      lengthFt: stored.lengthFt ?? 0,
      widthFt: stored.widthFt ?? 0,
      materialTotal: row.materialTotal,
      visibility: row.visibility,
      source: row.source,
      ipHash: row.ipHash,
      sessionHash: row.sessionHash,
      createdAt: row.createdAt,
    }
  })
}

export async function publishEstimate(raw: unknown, meta?: { formEngagedMs?: number }): Promise<PublishResult> {
  const parsed = estimateInputSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: "The estimate could not be read. Check the room size and try again." }
  }

  const identity = await requestIdentity()
  const sessionHash = sessionHashOf(await ensurePhotoSession())
  const rate = await takeRate("publish", [identity.ipHash, sessionHash ? `s:${sessionHash}` : null])
  if (!rate.ok) {
    await logAbuse(identity.ipHash, sessionHash, ["rate_limited"])
    return { ok: false, error: `${RATE_LIMIT_MESSAGE} Your project is still here.`, status: 429 }
  }

  const input = cleanInput(parsed.data)
  const region = regionById(input.regionId)
  input.regionId = region.id
  const estimate = computeEstimate(input)

  const engaged =
    typeof meta?.formEngagedMs === "number" && Number.isFinite(meta.formEngagedMs)
      ? Math.max(0, Math.min(86_400_000, Math.round(meta.formEngagedMs)))
      : null

  // Photos are public only when approved: by a passing moderation check here, or later by a reviewer.
  // The visitor's choice to share stays on the project; public pages show only approved photos.
  let photoFlagged = false
  if (input.sharePhotos || input.photoIds.length > 0) {
    const verdict = await moderatePhotoIds(input.photoIds)
    photoFlagged = verdict.flagged
    await recordPhotoVerdict(verdict, input.sharePhotos).catch(() => undefined)
  }

  const narrativeProbe = buildNarrative(input, estimate, "xxxxx")
  const classification = classifySubmission(input, estimate, {
    raw: parsed.data as EstimateInput,
    narrative: narrativeProbe,
    ipHash: identity.ipHash,
    sessionHash,
    formEngagedMs: engaged,
    recentPublishes: rate.recent,
    isAdminIp: identity.isAdminIp,
    photoFlagged,
    existing: await comparisonRows(input, identity.ipHash, sessionHash).catch(() => []),
  })
  if (classification.tier === "rejected") {
    await logAbuse(identity.ipHash, sessionHash, classification.reasons)
    return { ok: false, error: rejectionMessage(classification.reasons) }
  }

  const isPublic = classification.tier === "public" && estimate.indexable
  const reasons: QualityReason[] = classification.reasons
  const lines: EstimateLine[] = estimate.lines.map((line) => ({ ...line, alternatives: [] }))
  const faq = buildFaq(input, estimate)
  const title = buildTitle(input, estimate)
  const metaDescription = buildMetaDescription(input, estimate)

  for (let attempt = 0; attempt < 5; attempt++) {
    const id = shortId()
    const slug = buildSlug(input, estimate, id)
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
          indexable: isPublic,
          visibility: isPublic ? "public" : "private",
          source: "visitor",
          noindexReason: isPublic ? "" : (reasons.length > 0 ? reasonsToString(reasons) : estimate.noindexReason).slice(0, 300),
          ipHash: identity.ipHash,
          sessionHash,
          formEngagedMs: engaged,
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
      console.error(error instanceof Error ? error.message : "publish failed")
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
