import { describe, expect, it } from "vitest"
import { HIDDEN_OPTIONS, PER_UNIT_RANGES, ROOF_SIZE_BY_HOUSE_SIZE, type Range } from "@/data/estimator/per-unit-ranges"
import { ESTIMATOR_SOURCES } from "@/data/estimator/sources"
import { normalizeForMatch } from "@/lib/estimator/source-text"

const TODAY = new Date().toISOString().slice(0, 10)

/** "$3", "$3.50", "$1,400" forms a page may print for a number. */
function moneyForms(value: number): string[] {
  const forms = new Set<string>(["$" + value.toLocaleString("en-US", { maximumFractionDigits: 2 })])
  if (!Number.isInteger(value)) forms.add("$" + value.toFixed(2))
  else forms.add("$" + value.toFixed(2))
  return [...forms]
}

function evidenceHasMoney(evidence: string[], value: number): boolean {
  const text = normalizeForMatch(evidence.join(" "))
  return moneyForms(value).some((form) => text.includes(form))
}

function percentInEvidence(evidence: string[], percent: number): boolean {
  return normalizeForMatch(evidence.join(" ")).includes(Math.round(percent) + "%")
}

const ranges = (row: (typeof PER_UNIT_RANGES)[number]) =>
  ([row.installed, row.material, row.labor] as (Range | undefined)[]).filter((r): r is Range => r != null)

describe("estimator source registry", () => {
  it("has a unique id, https URL, publisher, title and a retrieved date for every source", () => {
    const ids = new Set<string>()
    for (const source of ESTIMATOR_SOURCES) {
      expect(ids.has(source.id)).toBe(false)
      ids.add(source.id)
      expect(source.url).toMatch(/^https:\/\/[^\s]+$/)
      expect(source.publisher.length).toBeGreaterThan(0)
      expect(source.title.length).toBeGreaterThan(0)
      expect(source.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(source.retrieved <= TODAY).toBe(true)
    }
  })
})

describe("per-unit range table", () => {
  it("gives every row a known source, a unit and at least one quoted phrase", () => {
    const sourceIds = new Set<string>(ESTIMATOR_SOURCES.map((source) => source.id))
    const ids = new Set<string>()
    for (const row of PER_UNIT_RANGES) {
      expect(ids.has(row.id), row.id).toBe(false)
      ids.add(row.id)
      expect(row.id).toBe(row.job + "." + (row.kind === "room-type" ? "room-" : row.kind === "room-size" ? "size-" : "") + row.key)
      expect(sourceIds.has(row.sourceId), row.id).toBe(true)
      expect(row.unit.length, row.id).toBeGreaterThan(0)
      expect(row.unitLabel.length, row.id).toBeGreaterThan(0)
      expect(row.evidence.length, row.id).toBeGreaterThan(0)
      for (const phrase of row.evidence) expect(phrase.trim().length, row.id).toBeGreaterThan(10)
    }
  })

  it("stores every dollar range low <= high, positive, and as printed in its quoted phrase", () => {
    for (const row of PER_UNIT_RANGES) {
      for (const range of ranges(row)) {
        expect(range.low, row.id).toBeGreaterThan(0)
        expect(range.high, row.id).toBeGreaterThanOrEqual(range.low)
        expect(evidenceHasMoney(row.evidence, range.low), row.id + " low " + range.low).toBe(true)
        expect(evidenceHasMoney(row.evidence, range.high), row.id + " high " + range.high).toBe(true)
      }
      if (row.laborShare) {
        expect(percentInEvidence(row.evidence, row.laborShare.low * 100)).toBe(true)
        expect(percentInEvidence(row.evidence, row.laborShare.high * 100)).toBe(true)
      }
      if (row.multiplier) {
        expect(percentInEvidence(row.evidence, (row.multiplier.low - 1) * 100)).toBe(true)
        expect(percentInEvidence(row.evidence, (row.multiplier.high - 1) * 100)).toBe(true)
      }
    }
  })

  it("has a price for every material option and an install trade where labor can be adjusted", () => {
    for (const row of PER_UNIT_RANGES.filter((item) => item.kind === "material-option" || item.kind === "room-type")) {
      expect(row.installed, row.id).toBeDefined()
      expect(row.trade, row.id).toBeDefined()
    }
    for (const row of PER_UNIT_RANGES.filter((item) => item.labor)) expect(row.trade, row.id).toBeDefined()
  })

  it("covers the three phase 1 jobs", () => {
    const count = (job: string) => PER_UNIT_RANGES.filter((row) => row.job === job && (row.kind === "material-option" || row.kind === "room-type")).length
    expect(count("roofing")).toBe(16)
    expect(count("flooring")).toBe(14)
    expect(count("painting")).toBe(8)
  })

  it("keeps the roof-size helper table increasing", () => {
    const rows = ROOF_SIZE_BY_HOUSE_SIZE.rows
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i][0]).toBeGreaterThan(rows[i - 1][0])
      expect(rows[i][1]).toBeGreaterThan(rows[i - 1][1])
    }
  })

  it("explains every hidden option and never prices it", () => {
    const keys = new Set(PER_UNIT_RANGES.map((row) => row.job + "." + row.key))
    for (const hidden of HIDDEN_OPTIONS) {
      expect(hidden.reason.length).toBeGreaterThan(10)
      expect(keys.has(hidden.job + "." + hidden.key)).toBe(false)
    }
  })
})
