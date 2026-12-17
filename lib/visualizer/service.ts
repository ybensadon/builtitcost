/**
 * Visualizer operations used by the routes. Dependencies are injected so tests run without Postgres, S3 or a
 * paid provider. Every failure path refunds the session quota and the day's spend (failures are never charged).
 */
import type { PhotoStorage } from "@/lib/photos/storage"
import type { JobId } from "@/lib/estimator/ui"
import { SESSION_PREVIEW_CAP, SESSION_UPLOAD_CAP, spendSettings, type SpendSettings } from "./config"
import { cleanUpload, checkUploadFile, registerToOriginal, VizImageError } from "./image"
import { buildPrompt, variantLabel, VIZ_OPTIONS } from "./options"
import type { VisualizerProvider } from "./provider"
import { canReserve, dayKey, expiryFor, isExpired, isTokenShape, newToken, previewsLeft, spendAllows, tokenHash } from "./session"
import type { VizImageRow, VizSessionRow, VizStore } from "./store"

export interface VizDeps {
  store: VizStore
  storage: PhotoStorage
  provider: VisualizerProvider | null
  now: () => Date
  spend: SpendSettings
  moderate?: (body: Buffer) => Promise<"passed" | "flagged" | "skipped">
}

export async function defaultDeps(): Promise<VizDeps> {
  const [{ vizStore }, { photoStorage }, { visualizerProvider }, moderation] = await Promise.all([
    import("./store"),
    import("@/lib/photos/storage"),
    import("./provider"),
    import("@/lib/photos/moderation"),
  ])
  return {
    store: vizStore(),
    storage: photoStorage(),
    provider: visualizerProvider(),
    now: () => new Date(),
    spend: spendSettings(),
    moderate: async (body) => {
      if (!moderation.moderationConfigured()) return "skipped"
      const out = await moderation.moderateImage(body, "image/jpeg")
      return out.status === "flagged" ? "flagged" : "passed"
    },
  }
}

export const MESSAGES = {
  tooMany: "You can add up to 4 photos. Remove one to add another.",
  unsafe: "We can't preview this photo. Try a photo of just the house.",
  failed: "This preview didn't work.",
  cap: "You've used this session's 12 previews. You can download the ones you have, and come back tomorrow for more.",
  busy: "Previews are busy right now. Your estimate still works. Try again in a few minutes.",
  upload: "Upload didn't finish. Check your connection and try again.",
  expired: "These previews were deleted after 24 hours.",
} as const

export type Lookup = { status: "none" } | { status: "expired" } | { status: "live"; session: VizSessionRow }

/** Reads the session for a cookie token. An expired session is deleted on sight (the hourly sweep is the backstop). */
export async function lookupSession(token: string | null | undefined, deps: VizDeps): Promise<Lookup> {
  if (!isTokenShape(token)) return { status: "none" }
  const session = await deps.store.findSession(tokenHash(token))
  if (!session) return { status: "expired" }
  if (isExpired(session.expiresAt, deps.now())) {
    await deleteSessionData(session.id, deps)
    return { status: "expired" }
  }
  return { status: "live", session }
}

export interface RenderView {
  id: string
  photoId: string
  label: string
  materialId: string
  colorId: string
  status: "pending" | "done" | "failed"
}

export interface PhotoView {
  id: string
  job: string
  width: number
  height: number
  renders: RenderView[]
}

export interface SessionView {
  expiresAt: string
  previewsLeft: number
  uploadsLeft: number
  photos: PhotoView[]
  inputs: Record<string, unknown> | null
}

export async function sessionView(session: VizSessionRow, deps: VizDeps, job?: JobId): Promise<SessionView> {
  const images = await deps.store.listImages(session.id)
  const photos = images.filter((img) => img.kind === "photo" && (!job || img.job === job))
  return {
    expiresAt: session.expiresAt.toISOString(),
    previewsLeft: previewsLeft(session.rendersUsed),
    uploadsLeft: Math.max(0, SESSION_UPLOAD_CAP - session.uploads),
    inputs: session.inputs,
    photos: photos.map((photo) => ({
      id: photo.id,
      job: photo.job,
      width: photo.width,
      height: photo.height,
      renders: images
        .filter((img) => img.kind === "render" && img.photoId === photo.id && img.status === "done")
        .map((img) => ({ id: img.id, photoId: photo.id, label: img.label, materialId: img.materialId, colorId: img.colorId, status: img.status })),
    })),
  }
}

export type UploadResult =
  | { ok: true; newToken: string | null; session: VizSessionRow; photo: PhotoView }
  | { ok: false; status: number; error: string; clearCookie?: boolean }

export async function uploadPhoto(
  input: { token: string | null; job: JobId; contentType: string; bytes: Buffer },
  deps: VizDeps,
): Promise<UploadResult> {
  try {
    checkUploadFile(input.contentType, input.bytes.length)
  } catch (error) {
    return { ok: false, status: 400, error: (error as Error).message }
  }
  let clean
  try {
    clean = await cleanUpload(input.bytes)
  } catch (error) {
    return { ok: false, status: 400, error: error instanceof VizImageError ? error.message : MESSAGES.upload }
  }
  if (deps.moderate && (await deps.moderate(clean.body)) === "flagged") return { ok: false, status: 422, error: MESSAGES.unsafe }

  const found = await lookupSession(input.token, deps)
  let session: VizSessionRow
  let fresh: string | null = null
  if (found.status === "live") session = found.session
  else {
    // The first successful upload starts the 24-hour clock. Nothing is created for a refused file.
    fresh = newToken()
    const now = deps.now()
    session = await deps.store.createSession({ tokenHash: tokenHash(fresh), expiresAt: expiryFor(now), now })
  }
  if (!(await deps.store.takeUpload(session.id, SESSION_UPLOAD_CAP))) return { ok: false, status: 409, error: MESSAGES.tooMany }
  const id = crypto.randomUUID()
  const key = "viz/" + session.id + "/" + id + ".jpg"
  try {
    await deps.storage.put(key, clean.body, "image/jpeg")
  } catch {
    await deps.store.releaseUpload(session.id)
    return { ok: false, status: 503, error: MESSAGES.upload }
  }
  const photo = await deps.store.addImage({
    id,
    sessionId: session.id,
    kind: "photo",
    job: input.job,
    storageKey: key,
    photoId: null,
    materialId: "",
    colorId: "",
    label: "",
    seed: 0,
    status: "done",
    width: clean.width,
    height: clean.height,
  })
  return { ok: true, newToken: fresh, session, photo: { id: photo.id, job: photo.job, width: photo.width, height: photo.height, renders: [] } }
}

export type RenderResult =
  | { ok: true; render: RenderView; previewsLeft: number }
  | { ok: false; status: number; code: "cap" | "busy" | "bad_photo" | "unsafe" | "failed" | "not_found"; error: string; previewsLeft: number }

export async function renderVariant(
  input: { session: VizSessionRow; photoId: string; materialId: string; colorId: string; seed?: number; ipHash: string },
  deps: VizDeps,
): Promise<RenderResult> {
  const { store } = deps
  const { session } = input
  const left = async () => previewsLeft((await store.findSession(session.tokenHash))?.rendersUsed ?? SESSION_PREVIEW_CAP)
  const photo = await store.getImage(input.photoId)
  if (!photo || photo.sessionId !== session.id || photo.kind !== "photo") return { ok: false, status: 404, code: "not_found", error: "Photo not found.", previewsLeft: await left() }
  const job = photo.job as JobId
  const prompt = VIZ_OPTIONS[job] ? buildPrompt(job, input.materialId, input.colorId) : null
  if (!prompt) return { ok: false, status: 400, code: "failed", error: "Pick a material and a color.", previewsLeft: await left() }

  if (!canReserve(session.rendersUsed, 1) || !(await store.reserveRenders(session.id, 1, SESSION_PREVIEW_CAP))) {
    return { ok: false, status: 429, code: "cap", error: MESSAGES.cap, previewsLeft: 0 }
  }
  const provider = deps.provider
  const cost = provider?.name === "mock" ? 0 : deps.spend.costPerRenderUsd
  const day = dayKey(deps.now())
  const refuse = async (code: "busy") => {
    await store.refundRenders(session.id, 1)
    return { ok: false as const, status: 503, code, error: MESSAGES.busy, previewsLeft: await left() }
  }
  if (!provider || !spendAllows(0, cost, deps.spend.dailyCapUsd)) return refuse("busy")
  if (!(await store.takeIpRender(input.ipHash, deps.now()))) return refuse("busy")
  if (!(await store.reserveSpend(day, cost ?? 0, cost === 0 ? null : deps.spend.dailyCapUsd))) return refuse("busy")

  const seed = input.seed ?? Math.floor(Math.random() * 2 ** 31)
  const id = crypto.randomUUID()
  const key = "viz/" + session.id + "/" + id + ".jpg"
  const pending = await store.addImage({
    id,
    sessionId: session.id,
    kind: "render",
    job: photo.job,
    storageKey: key,
    photoId: photo.id,
    materialId: input.materialId,
    colorId: input.colorId,
    label: variantLabel(job, input.materialId, input.colorId),
    seed,
    status: "pending",
    width: photo.width,
    height: photo.height,
  })
  const fail = async (code: "bad_photo" | "unsafe" | "failed" | "busy") => {
    await store.deleteImage(pending.id)
    await store.refundRenders(session.id, 1)
    await store.settleSpend(day, cost ?? 0, false)
    const error = code === "bad_photo" ? VIZ_OPTIONS[job].badPhoto : code === "unsafe" ? MESSAGES.unsafe : code === "busy" ? MESSAGES.busy : MESSAGES.failed
    return { ok: false as const, status: code === "busy" ? 503 : 422, code, error, previewsLeft: await left() }
  }
  try {
    const original = await deps.storage.get(photo.storageKey)
    if (!original) return fail("failed")
    const out = await provider.render({ job, image: original.body, width: photo.width, height: photo.height, prompt, materialId: input.materialId, colorId: input.colorId, seed })
    if (!out.ok) return fail(out.code)
    const aligned = await registerToOriginal(out.image, photo.width, photo.height)
    await deps.storage.put(key, aligned, "image/jpeg")
    await store.updateImage(pending.id, { status: "done" })
    await store.settleSpend(day, cost ?? 0, true)
  } catch {
    return fail("failed")
  }
  return {
    ok: true,
    render: { id: pending.id, photoId: photo.id, label: pending.label, materialId: input.materialId, colorId: input.colorId, status: "done" },
    previewsLeft: await left(),
  }
}

/** Deletes every image (originals and renders) and then the record, which holds the saved estimate inputs. */
export async function deleteSessionData(sessionId: string, deps: VizDeps): Promise<void> {
  const images = await deps.store.listImages(sessionId)
  for (const img of images) await deps.storage.delete(img.storageKey).catch(() => undefined)
  await deps.store.deleteSession(sessionId)
}

export async function deletePhoto(session: VizSessionRow, photoId: string, deps: VizDeps): Promise<boolean> {
  const images = await deps.store.listImages(session.id)
  const photo = images.find((img) => img.id === photoId && img.kind === "photo")
  if (!photo) return false
  for (const img of images.filter((i) => i.id === photoId || i.photoId === photoId)) {
    await deps.storage.delete(img.storageKey).catch(() => undefined)
    await deps.store.deleteImage(img.id)
  }
  await deps.store.releaseUpload(session.id)
  return true
}

export type ImageRead = { status: 200; image: VizImageRow; body: Buffer } | { status: 404 } | { status: 410 }

/** An image is served only to the session that made it; after expiry the answer is 410 Gone. */
export async function readImage(lookup: Lookup, id: string, deps: VizDeps): Promise<ImageRead> {
  if (lookup.status === "expired") return { status: 410 }
  if (lookup.status === "none") return { status: 404 }
  const image = await deps.store.getImage(id)
  if (!image || image.sessionId !== lookup.session.id || image.status !== "done") return { status: 404 }
  const stored = await deps.storage.get(image.storageKey)
  if (!stored) return { status: 410 }
  return { status: 200, image, body: stored.body }
}

/** Hourly sweep: removes sessions past expiresAt with their images. Returns how many were removed. */
export async function sweepExpired(deps: VizDeps): Promise<number> {
  let removed = 0
  for (;;) {
    const batch = await deps.store.expiredSessions(deps.now(), 100)
    if (batch.length === 0) return removed
    for (const row of batch) {
      await deleteSessionData(row.id, deps)
      removed += 1
    }
    if (batch.length < 100) return removed
  }
}
