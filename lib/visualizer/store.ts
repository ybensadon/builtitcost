/**
 * Session and image records for the visualizer. Postgres via Prisma in production; an in-process memory store
 * for local dev and tests (VISUALIZER_STORE=memory, refused in production). No PII: no IP, email or user agent.
 */
import { randomUUID } from "crypto"
import { IP_RENDER_CAP_PER_DAY, storeKind } from "./config"

export interface VizSessionRow {
  id: string
  tokenHash: string
  createdAt: Date
  expiresAt: Date
  rendersUsed: number
  uploads: number
  inputs: Record<string, unknown> | null
}

export type VizImageKind = "photo" | "render"
export type VizImageStatus = "pending" | "done" | "failed"

export interface VizImageRow {
  id: string
  sessionId: string
  kind: VizImageKind
  job: string
  storageKey: string
  photoId: string | null
  materialId: string
  colorId: string
  label: string
  seed: number
  status: VizImageStatus
  width: number
  height: number
  createdAt: Date
}

export type NewImage = Omit<VizImageRow, "id" | "createdAt"> & { id?: string }

export interface UsageRow {
  day: string
  renders: number
  failed: number
  spentUsd: number
}

export interface VizStore {
  createSession(input: { tokenHash: string; expiresAt: Date; now: Date }): Promise<VizSessionRow>
  findSession(tokenHash: string): Promise<VizSessionRow | null>
  deleteSession(id: string): Promise<void>
  saveInputs(id: string, inputs: Record<string, unknown>): Promise<void>
  /** Counts one upload when under the cap. */
  takeUpload(id: string, cap: number): Promise<boolean>
  releaseUpload(id: string): Promise<void>
  /** Reserves n renders when they all fit under the cap. */
  reserveRenders(id: string, n: number, cap: number): Promise<boolean>
  refundRenders(id: string, n: number): Promise<void>
  listImages(sessionId: string): Promise<VizImageRow[]>
  getImage(id: string): Promise<VizImageRow | null>
  addImage(row: NewImage): Promise<VizImageRow>
  updateImage(id: string, patch: Partial<Pick<VizImageRow, "status" | "width" | "height" | "storageKey">>): Promise<void>
  deleteImage(id: string): Promise<void>
  /** Adds amount to today's spend when it stays under the cap (cap null = no cap, used by the free mock). */
  reserveSpend(day: string, amount: number, cap: number | null): Promise<boolean>
  settleSpend(day: string, amount: number, ok: boolean): Promise<void>
  /** IP ceiling: 40 renders per 24 h per hashed address. The hash is pruned after the window. */
  takeIpRender(ipHash: string, now: Date): Promise<boolean>
  expiredSessions(now: Date, take?: number): Promise<{ id: string }[]>
  usage(days: number): Promise<UsageRow[]>
}

// ------------------------------------------------------------------------------------------------- memory

export function memoryStore(): VizStore {
  const sessions = new Map<string, VizSessionRow>()
  const images = new Map<string, VizImageRow>()
  const usage = new Map<string, UsageRow>()
  const ipHits = new Map<string, number[]>()
  const day = (d: string) => usage.get(d) ?? (usage.set(d, { day: d, renders: 0, failed: 0, spentUsd: 0 }), usage.get(d)!)
  return {
    async createSession({ tokenHash, expiresAt, now }) {
      const row: VizSessionRow = { id: randomUUID(), tokenHash, createdAt: now, expiresAt, rendersUsed: 0, uploads: 0, inputs: null }
      sessions.set(row.id, row)
      return { ...row }
    },
    async findSession(hash) {
      for (const row of sessions.values()) if (row.tokenHash === hash) return { ...row }
      return null
    },
    async deleteSession(id) {
      sessions.delete(id)
      for (const [key, img] of images) if (img.sessionId === id) images.delete(key)
    },
    async saveInputs(id, inputs) {
      const row = sessions.get(id)
      if (row) row.inputs = inputs
    },
    async takeUpload(id, cap) {
      const row = sessions.get(id)
      if (!row || row.uploads >= cap) return false
      row.uploads += 1
      return true
    },
    async releaseUpload(id) {
      const row = sessions.get(id)
      if (row && row.uploads > 0) row.uploads -= 1
    },
    async reserveRenders(id, n, cap) {
      const row = sessions.get(id)
      if (!row || row.rendersUsed + n > cap) return false
      row.rendersUsed += n
      return true
    },
    async refundRenders(id, n) {
      const row = sessions.get(id)
      if (row) row.rendersUsed = Math.max(0, row.rendersUsed - n)
    },
    async listImages(sessionId) {
      return [...images.values()].filter((img) => img.sessionId === sessionId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map((img) => ({ ...img }))
    },
    async getImage(id) {
      const img = images.get(id)
      return img ? { ...img } : null
    },
    async addImage(row) {
      const img: VizImageRow = { ...row, id: row.id ?? randomUUID(), createdAt: new Date() }
      images.set(img.id, img)
      return { ...img }
    },
    async updateImage(id, patch) {
      const img = images.get(id)
      if (img) Object.assign(img, patch)
    },
    async deleteImage(id) {
      images.delete(id)
    },
    async reserveSpend(d, amount, cap) {
      const row = day(d)
      if (cap != null && row.spentUsd + amount > cap + 1e-9) return false
      row.spentUsd += amount
      return true
    },
    async settleSpend(d, amount, ok) {
      const row = day(d)
      if (ok) row.renders += 1
      else {
        row.failed += 1
        row.spentUsd = Math.max(0, row.spentUsd - amount)
      }
    },
    async takeIpRender(ipHash, now) {
      const since = now.getTime() - 24 * 60 * 60 * 1000
      const hits = (ipHits.get(ipHash) ?? []).filter((t) => t > since)
      if (hits.length >= IP_RENDER_CAP_PER_DAY) {
        ipHits.set(ipHash, hits)
        return false
      }
      hits.push(now.getTime())
      ipHits.set(ipHash, hits)
      return true
    },
    async expiredSessions(now, take = 200) {
      return [...sessions.values()].filter((row) => row.expiresAt.getTime() <= now.getTime()).slice(0, take).map((row) => ({ id: row.id }))
    },
    async usage(days) {
      return [...usage.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, days)
    },
  }
}

// ------------------------------------------------------------------------------------------------- prisma

async function db() {
  return (await import("@/lib/db")).prisma
}

function sessionRow(row: { id: string; tokenHash: string; createdAt: Date; expiresAt: Date; rendersUsed: number; uploads: number; inputs: unknown }): VizSessionRow {
  return { ...row, inputs: (row.inputs as Record<string, unknown> | null) ?? null }
}

export function prismaStore(): VizStore {
  return {
    async createSession({ tokenHash, expiresAt, now }) {
      const p = await db()
      return sessionRow(await p.vizSession.create({ data: { tokenHash, expiresAt, createdAt: now } }))
    },
    async findSession(hash) {
      const p = await db()
      const row = await p.vizSession.findUnique({ where: { tokenHash: hash } })
      return row ? sessionRow(row) : null
    },
    async deleteSession(id) {
      const p = await db()
      await p.vizSession.deleteMany({ where: { id } })
    },
    async saveInputs(id, inputs) {
      const p = await db()
      await p.vizSession.updateMany({ where: { id }, data: { inputs: inputs as object } })
    },
    async takeUpload(id, cap) {
      const p = await db()
      const res = await p.vizSession.updateMany({ where: { id, uploads: { lt: cap } }, data: { uploads: { increment: 1 } } })
      return res.count === 1
    },
    async releaseUpload(id) {
      const p = await db()
      await p.vizSession.updateMany({ where: { id, uploads: { gt: 0 } }, data: { uploads: { decrement: 1 } } })
    },
    async reserveRenders(id, n, cap) {
      const p = await db()
      const res = await p.vizSession.updateMany({ where: { id, rendersUsed: { lte: cap - n } }, data: { rendersUsed: { increment: n } } })
      return res.count === 1
    },
    async refundRenders(id, n) {
      const p = await db()
      await p.vizSession.updateMany({ where: { id, rendersUsed: { gte: n } }, data: { rendersUsed: { decrement: n } } })
    },
    async listImages(sessionId) {
      const p = await db()
      return (await p.vizImage.findMany({ where: { sessionId }, orderBy: { createdAt: "asc" } })) as VizImageRow[]
    },
    async getImage(id) {
      const p = await db()
      return ((await p.vizImage.findUnique({ where: { id } })) as VizImageRow | null) ?? null
    },
    async addImage(row) {
      const p = await db()
      return (await p.vizImage.create({ data: row })) as VizImageRow
    },
    async updateImage(id, patch) {
      const p = await db()
      await p.vizImage.updateMany({ where: { id }, data: patch })
    },
    async deleteImage(id) {
      const p = await db()
      await p.vizImage.deleteMany({ where: { id } })
    },
    async reserveSpend(day, amount, cap) {
      const p = await db()
      await p.vizDailyUsage.upsert({ where: { day }, create: { day }, update: {} })
      const where = cap == null ? { day } : { day, spentUsd: { lte: cap - amount + 1e-9 } }
      const res = await p.vizDailyUsage.updateMany({ where, data: { spentUsd: { increment: amount } } })
      return res.count === 1
    },
    async settleSpend(day, amount, ok) {
      const p = await db()
      await p.vizDailyUsage.updateMany({
        where: { day },
        data: ok ? { renders: { increment: 1 } } : { failed: { increment: 1 }, spentUsd: { decrement: amount } },
      })
    },
    async takeIpRender(ipHash, now) {
      const { takeRate } = await import("@/lib/rate-limit")
      const res = await takeRate("vizRender", [ipHash], 1, now)
      return res.ok
    },
    async expiredSessions(now, take = 200) {
      const p = await db()
      return p.vizSession.findMany({ where: { expiresAt: { lte: now } }, select: { id: true }, take })
    },
    async usage(days) {
      const p = await db()
      return p.vizDailyUsage.findMany({ orderBy: { day: "desc" }, take: days, select: { day: true, renders: true, failed: true, spentUsd: true } })
    },
  }
}

const globalStore = globalThis as unknown as { __bicVizStore?: VizStore }

export function vizStore(): VizStore {
  if (storeKind() === "memory") return (globalStore.__bicVizStore ??= memoryStore())
  return prismaStore()
}
