/**
 * REPORT-ONLY scan of visitor-published estimates that look like tests or throwaways.
 *
 *   DATABASE_URL=... npx tsx scripts/flag-test-estimates.ts [--out report.csv] [--all]
 *
 * It runs the same quality classifier the publish action uses, on the stored fields of every non-library
 * estimate, and writes a CSV of candidates with a recommended action for a human to review.
 * It never writes, deletes, unpublishes, or changes anything: it opens one read-only transaction and only SELECTs.
 * Works before and after the quality_tiers migration (it does not need the new columns).
 * Pass --all to include rows that classify as public.
 */
import fs from "fs"
import { PrismaClient } from "@prisma/client"
import legacySlugs from "../data/legacy-slugs.json"
import { classifySubmission, reasonLabel, type ExistingProject, type QualityReason } from "../lib/quality"
import { locationSlug as slugLocation } from "../lib/content"
import type { EstimateInput, EstimateLine } from "../lib/types"

export interface ScanRow {
  slug: string
  shortId: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  locationSlug: string
  floorArea: number
  materialTotal: number
  multiplier: number
  indexable: boolean
  noindexReason: string
  narrative: string
  inputJson: string
  linesJson: string
  createdAt: Date
  source: string | null
}

export interface Candidate {
  row: ScanRow
  tier: "rejected" | "private" | "public"
  reasons: QualityReason[]
  recommendation: string
}

function parse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function recommend(tier: string, reasons: QualityReason[], currentlyIndexed: boolean): string {
  if (tier === "public") return "keep"
  if (reasons.includes("duplicate")) return "unpublish copy: same project already has a page (keep the earliest)"
  if (tier === "rejected") {
    return currentlyIndexed ? "review for delete or unpublish (410): would be rejected today and is indexed" : "review for delete: would be rejected today"
  }
  return currentlyIndexed ? "make private (noindex): thin or incomplete, would not be public today" : "keep private"
}

/**
 * Classifies rows with the production classifier. Rows are compared oldest first, so a duplicate is flagged
 * against the earliest copy and the earliest copy stays clean. Library rows take part only as comparison targets.
 */
export function scanRows(rows: ScanRow[], librarySlugs: Set<string>, now = new Date()): Candidate[] {
  const asExisting = (row: ScanRow): ExistingProject => {
    const input = parse<Partial<EstimateInput>>(row.inputJson, {})
    return {
      slug: row.slug,
      projectType: row.projectType,
      tier: row.tier,
      variant: typeof input.variant === "string" ? input.variant : "",
      city: row.city,
      state: row.state,
      locationSlug: row.locationSlug || slugLocation(row.city, row.state),
      lengthFt: input.lengthFt ?? 0,
      widthFt: input.widthFt ?? 0,
      materialTotal: row.materialTotal,
      visibility: "public",
      source: librarySlugs.has(row.slug) || row.source === "library" ? "library" : "visitor",
      ipHash: null,
      sessionHash: null,
      createdAt: row.createdAt,
    }
  }
  const ordered = [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
  const library = ordered.filter((row) => librarySlugs.has(row.slug) || row.source === "library")
  const visitors = ordered.filter((row) => !librarySlugs.has(row.slug) && row.source !== "library")
  const out: Candidate[] = []
  const seen: ExistingProject[] = library.map(asExisting)
  for (const row of visitors) {
    const input = parse<EstimateInput>(row.inputJson, {} as EstimateInput)
    const lines = parse<EstimateLine[]>(row.linesJson, [])
    const sameType = seen.filter((other) => other.projectType === row.projectType)
    let result: { tier: Candidate["tier"]; reasons: QualityReason[] }
    try {
      result = classifySubmission(
        input,
        { floorArea: row.floorArea, materialTotal: row.materialTotal, lines, multiplier: row.multiplier },
        { narrative: row.narrative, skipSoftSignals: true, existing: sameType, now },
      )
    } catch {
      result = { tier: "rejected", reasons: ["totals_mismatch"] }
    }
    out.push({ row, ...result, recommendation: recommend(result.tier, result.reasons, row.indexable) })
    // A row that classified public (or is currently indexed) is a fair duplicate target for later rows.
    if (result.tier === "public" || row.indexable) seen.push(asExisting(row))
  }
  return out
}

function csvCell(value: string | number | boolean | null): string {
  const text = value == null ? "" : String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(candidates: Candidate[]): string {
  const header = ["slug", "url", "created_at_utc", "project_type", "city", "state", "material_total", "currently_indexed", "proposed_tier", "reasons", "recommended_action"]
  const lines = candidates.map(({ row, tier, reasons, recommendation }) =>
    [
      row.slug,
      `https://builditcost.com/estimates/${row.slug}`,
      row.createdAt.toISOString(),
      row.projectType,
      row.city,
      row.state,
      row.materialTotal,
      row.indexable,
      tier,
      reasons.map((reason) => reasonLabel(reason)).join("; "),
      recommendation,
    ]
      .map(csvCell)
      .join(","),
  )
  return [header.join(","), ...lines].join("\n") + "\n"
}

async function main() {
  const args = process.argv.slice(2)
  const outIndex = args.indexOf("--out")
  const outPath = outIndex >= 0 ? args[outIndex + 1] : null
  const includeAll = args.includes("--all")
  const url = process.env.DATABASE_URL
  if (!url) {
    console.error("Set DATABASE_URL. This script only reads.")
    process.exit(1)
  }
  const host = (() => {
    try {
      return new URL(url).host
    } catch {
      return "unknown host"
    }
  })()
  const prisma = new PrismaClient({ datasources: { db: { url } } })
  try {
    const rows = await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY")
      const columns = await tx.$queryRawUnsafe<{ column_name: string }[]>(
        `SELECT column_name FROM information_schema.columns WHERE table_name = 'Estimate' AND column_name = 'source'`,
      )
      const sourceColumn = columns.length > 0 ? `, "source"` : `, NULL::text AS "source"`
      return tx.$queryRawUnsafe<ScanRow[]>(
        `SELECT "slug", "shortId", "title", "projectType", "tier", "city", "state", "locationSlug", "floorArea", "materialTotal", "multiplier", "indexable", "noindexReason", "narrative", "inputJson", "linesJson", "createdAt"${sourceColumn} FROM "Estimate" ORDER BY "createdAt" ASC`,
      )
    })
    const library = new Set<string>(Object.values(legacySlugs as Record<string, string>))
    for (const row of rows) if (row.source === "library") library.add(row.slug)
    // A library row already renamed by the new seed is found by its short id.
    const { samples } = await import("../lib/library-spec")
    const libraryIds = new Set<string>(samples.map((sample) => sample.shortId))
    for (const row of rows) if (libraryIds.has(row.shortId)) library.add(row.slug)
    const candidates = scanRows(rows, library)
    const flagged = candidates.filter((candidate) => includeAll || candidate.tier !== "public")
    const csv = toCsv(flagged)
    if (outPath) fs.writeFileSync(outPath, csv)
    else process.stdout.write(csv)
    const count = (tier: string) => candidates.filter((candidate) => candidate.tier === tier).length
    console.error(
      `Scanned ${candidates.length} visitor estimates on ${host} (library rows excluded): ${count("rejected")} would be rejected, ${count("private")} would be private, ${count("public")} look fine. Nothing was changed.${outPath ? ` Report: ${outPath}` : ""}`,
    )
  } finally {
    await prisma.$disconnect()
  }
}

if (process.argv[1] && /flag-test-estimates\.ts$/.test(process.argv[1])) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
