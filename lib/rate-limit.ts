import { prisma } from "@/lib/db"

export interface RateRule {
  windowMs: number
  max: number
}

const MIN = 60 * 1000
const HOUR = 60 * MIN

/**
 * Per-IP limits from the quality policy. The publish hour cap is 9, so the tenth
 * publish in an hour is the one that is refused.
 */
export const LIMITS = {
  publish: [
    { windowMs: 10 * MIN, max: 5 },
    { windowMs: HOUR, max: 9 },
  ],
  photoUpload: [
    { windowMs: 10 * MIN, max: 10 },
    { windowMs: HOUR, max: 30 },
  ],
  photoAnalyze: [{ windowMs: 10 * MIN, max: 8 }],
  adminLogin: [
    { windowMs: 10 * MIN, max: 8 },
    { windowMs: HOUR, max: 20 },
  ],
  /** Every request to /api/admin/*, per address. Generous: a weekly review makes a few hundred calls. */
  adminApi: [
    { windowMs: 10 * MIN, max: 300 },
    { windowMs: HOUR, max: 1500 },
  ],
  /** Wrong or missing bearer tokens, per address. Once spent, even a correct token is refused until it clears. */
  adminApiFail: [
    { windowMs: 10 * MIN, max: 8 },
    { windowMs: HOUR, max: 20 },
  ],
  /** AI visualizer renders per address (DESIGN 11.7). Counters are pruned after 24 h like every other kind. */
  vizRender: [{ windowMs: 24 * HOUR, max: 40 }],
} satisfies Record<string, RateRule[]>

export type RateKind = keyof typeof LIMITS

export const RATE_LIMIT_MESSAGE = "Too many requests from this connection. Wait a few minutes and try again."

export interface RateResult {
  ok: boolean
  retryAfterSec: number
  /** Events already counted for the longest-lived rule's shortest window (10 minutes), before this call. */
  recent: number
}

/**
 * Counts this key's recent events and, when under every limit, records `count` new ones.
 * A refused call is still recorded as one event so a loop cannot keep probing for free.
 */
export async function takeRate(kind: RateKind, keys: (string | null | undefined)[], count = 1, now = new Date()): Promise<RateResult> {
  const rules: RateRule[] = LIMITS[kind]
  const active = keys.filter((key): key is string => Boolean(key))
  if (active.length === 0) return { ok: true, retryAfterSec: 0, recent: 0 }
  const oldest = Math.max(...rules.map((rule) => rule.windowMs))
  const since = new Date(now.getTime() - oldest)
  const rows = await prisma.rateEvent.findMany({
    where: { kind, ipHash: { in: active }, createdAt: { gte: since } },
    select: { ipHash: true, createdAt: true },
  })
  let retryAfterMs = 0
  let recent = 0
  for (const key of active) {
    const mine = rows.filter((row) => row.ipHash === key).map((row) => row.createdAt.getTime())
    for (const rule of rules) {
      const inWindow = mine.filter((time) => time > now.getTime() - rule.windowMs).sort((a, b) => a - b)
      if (rule.windowMs === 10 * MIN) recent = Math.max(recent, inWindow.length)
      if (inWindow.length + count > rule.max) {
        const free = inWindow[Math.max(0, inWindow.length + count - rule.max - 1)] ?? now.getTime()
        retryAfterMs = Math.max(retryAfterMs, free + rule.windowMs - now.getTime())
      }
    }
  }
  const ok = retryAfterMs === 0
  const events = ok ? count : 1
  await prisma.rateEvent.createMany({
    data: active.flatMap((key) => Array.from({ length: events }, () => ({ kind, ipHash: key, createdAt: now }))),
  })
  // Counters are kept for a day at most. The createdAt index keeps this cheap.
  await prisma.rateEvent.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - 24 * HOUR) } } }).catch(() => undefined)
  return { ok, retryAfterSec: Math.max(1, Math.ceil(retryAfterMs / 1000)), recent }
}

/** Seconds until `key` is under every `kind` limit again, or 0. Reads only: records nothing. */
export async function lockoutSeconds(kind: RateKind, key: string, now = new Date()): Promise<number> {
  const rules: RateRule[] = LIMITS[kind]
  const oldest = Math.max(...rules.map((rule) => rule.windowMs))
  const rows = await prisma.rateEvent.findMany({
    where: { kind, ipHash: key, createdAt: { gte: new Date(now.getTime() - oldest) } },
    select: { createdAt: true },
  })
  const times = rows.map((row) => row.createdAt.getTime())
  let retryAfterMs = 0
  for (const rule of rules) {
    const inWindow = times.filter((time) => time > now.getTime() - rule.windowMs).sort((a, b) => a - b)
    if (inWindow.length >= rule.max) {
      const free = inWindow[inWindow.length - rule.max]
      retryAfterMs = Math.max(retryAfterMs, free + rule.windowMs - now.getTime())
    }
  }
  return retryAfterMs === 0 ? 0 : Math.max(1, Math.ceil(retryAfterMs / 1000))
}

export async function logAbuse(ipHash: string, sessionHash: string | null, reasons: string[]): Promise<void> {
  try {
    await prisma.abuseLog.create({ data: { ipHash, sessionHash, reason: reasons.join(", ").slice(0, 300) } })
  } catch (error) {
    console.error("abuse log failed", error instanceof Error ? error.message : "unknown")
  }
}
