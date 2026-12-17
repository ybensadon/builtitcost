/**
 * "See it on your home" AI visualizer settings (DESIGN.md section 11). Server-only.
 *
 * Everything is off unless VISUALIZER_ENABLED is set. Money settings have no defaults on purpose: with the
 * hosted provider, renders are refused ("Previews are busy") until VISUALIZER_DAILY_SPEND_CAP_USD and
 * VISUALIZER_COST_PER_RENDER_USD are both set in the Render service's own Environment tab.
 */
import type { JobId } from "@/lib/estimator/ui"

export const VIZ_TTL_MS = 24 * 60 * 60 * 1000
export const SESSION_PREVIEW_CAP = 12
export const SESSION_UPLOAD_CAP = 4
export const IP_RENDER_CAP_PER_DAY = 40
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
export const MIN_SHORT_SIDE = 800
export const LONG_EDGE = 2048
export const RENDER_TIMEOUT_MS = 60_000
export const VIZ_COOKIE = "bic_viz"

/** Visualizer job ids (DESIGN 11.8) for each estimator page. Exterior painting has no estimator page yet. */
export const VIZ_JOB_FOR: Record<JobId, string> = {
  roofing: "roofing",
  painting: "painting-interior",
  flooring: "flooring",
}

export const VIZ_PAGE_PATH: Record<JobId, string> = {
  roofing: "/roofing-cost",
  painting: "/interior-painting-cost",
  flooring: "/flooring-cost",
}

type Env = Record<string, string | undefined>

function on(value: string | undefined): boolean {
  return ["1", "true", "yes", "on"].includes((value ?? "").trim().toLowerCase())
}

export function visualizerEnabled(env: Env = process.env): boolean {
  return on(env.VISUALIZER_ENABLED)
}

/** Per-job allowlist. Unset = every job that has a page. */
export function allowedVizJobs(env: Env = process.env): Set<string> {
  const raw = (env.VISUALIZER_JOBS ?? "").trim()
  if (!raw) return new Set(Object.values(VIZ_JOB_FOR))
  return new Set(raw.split(",").map((part) => part.trim()).filter(Boolean))
}

export function visualizerOnFor(job: JobId, env: Env = process.env): boolean {
  return visualizerEnabled(env) && allowedVizJobs(env).has(VIZ_JOB_FOR[job])
}

export type ProviderName = "openai" | "mock"

/** "mock" (a local tint, no network, no cost) is refused in production. */
export function providerName(env: Env = process.env): ProviderName | null {
  const name = (env.VISUALIZER_PROVIDER ?? "").trim().toLowerCase()
  if (name === "openai") return "openai"
  if (name === "mock") return env.NODE_ENV === "production" ? null : "mock"
  return env.NODE_ENV === "production" ? "openai" : "mock"
}

function money(value: string | undefined): number | null {
  if (value == null || value.trim() === "") return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export interface SpendSettings {
  /** Daily cap in US dollars for all renders. null = not set: hosted renders are refused (fail closed). */
  dailyCapUsd: number | null
  /** What one render costs, used to count against the cap. null = not set: refused. */
  costPerRenderUsd: number | null
}

export function spendSettings(env: Env = process.env): SpendSettings {
  return { dailyCapUsd: money(env.VISUALIZER_DAILY_SPEND_CAP_USD), costPerRenderUsd: money(env.VISUALIZER_COST_PER_RENDER_USD) }
}

/** Store for session records: Postgres (default) or in-process memory (local dev and tests only). */
export function storeKind(env: Env = process.env): "prisma" | "memory" {
  return env.VISUALIZER_STORE === "memory" && env.NODE_ENV !== "production" ? "memory" : "prisma"
}
