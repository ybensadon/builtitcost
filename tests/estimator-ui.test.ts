import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { EmptyResult, ResultCard, ResultSkeleton, splitParts } from "@/components/estimator/result-card"
import { JOB_COPY } from "@/components/estimator/copy"
import { cleanParams } from "@/lib/estimator/analytics"
import { estimate } from "@/lib/estimator/engine"
import { FLOORING_LIMITS, ROOFING_LIMITS, getJobCatalog } from "@/lib/estimator/jobs"
import { inputFromQuery } from "@/lib/estimator/query"
import {
  NOTED_FIELDS,
  apiParams,
  assumedRows,
  canEstimate,
  engineTearOff,
  floorAreaFromRooms,
  initialState,
  levelBadge,
  paintingMode,
  moneyRange,
  perUnitNote,
  possibleExtras,
  reconcileResult,
  referenceRange,
  roofAreaFromHouse,
  shareParams,
  sizeError,
  type JobId,
  type UiState,
} from "@/lib/estimator/ui"

const JOBS: JobId[] = ["roofing", "painting", "flooring"]
const fmt = (n: number) => n.toLocaleString("en-US")

function run(state: UiState) {
  return estimate(inputFromQuery(apiParams(state)))
}

function typed(job: JobId, sizeText: string, extra: Partial<UiState> = {}): UiState {
  return { ...initialState(job, getJobCatalog(job)), sizeText, sizeSource: "typed", ...extra }
}

function card(state: UiState) {
  const catalog = getJobCatalog(state.job)
  // The estimator reconciles every engine result before showing it (review 8).
  const result = reconcileResult(run(state))
  return renderToStaticMarkup(
    createElement(ResultCard, {
      state,
      result,
      catalog,
      actions: { materialsHref: null, quoteHref: "/quote-checker", copyLabel: "Copy link" },
    }),
  )
}

describe("no default size is shown as if the visitor entered it (DESIGN 15.3)", () => {
  for (const job of JOBS) {
    it(job + ": first load has an empty size box and no estimate", () => {
      const catalog = getJobCatalog(job)
      const state = initialState(job, catalog)
      expect(state.sizeText).toBe("")
      expect(state.sizeSource).toBeNull()
      expect(canEstimate(state, catalog)).toBe(false)
    })
  }

  it("does not estimate when only material and ZIP are set", () => {
    const catalog = getJobCatalog("roofing")
    const state = initialState("roofing", catalog, { mat: "metal-standing-seam", zip: "75214" })
    expect(state.option).toBe("metal-standing-seam")
    expect(state.zip).toBe("75214")
    expect(canEstimate(state, catalog)).toBe(false)
  })

  it("empty result shows the sourced national per-unit range, never the engine default size or its total", () => {
    for (const job of JOBS) {
      const catalog = getJobCatalog(job)
      const state = initialState(job, catalog)
      const html = renderToStaticMarkup(createElement(EmptyResult, { state, catalog }))
      expect(html).toContain("For reference")
      const ref = referenceRange(catalog, state.option)
      expect(ref).not.toBeNull()
      expect(html).toContain(catalog.sources[0].publisher)
      if (job === "roofing") expect(html).not.toContain(fmt(ROOFING_LIMITS.default))
      if (job === "flooring") expect(html).not.toMatch(/\b300 sq ft\b/)
      // No total range from a default-size run.
      const q = new URLSearchParams({ job })
      if (job === "roofing") q.set("size", String(ROOFING_LIMITS.default))
      if (job === "flooring") q.set("size", String(FLOORING_LIMITS.default))
      const defaultRun = estimate(inputFromQuery(q))
      expect(html).not.toContain("$" + fmt(defaultRun.low))
      expect(html).not.toContain("$" + fmt(defaultRun.high))
    }
  })

  it("reference range is the catalog's own per-unit range for the chosen option", () => {
    const catalog = getJobCatalog("roofing")
    const ref = referenceRange(catalog, "asphalt-architectural")!
    const opt = catalog.options.find((o) => o.id === "asphalt-architectural")!
    expect(JSON.stringify(ref)).toContain(String(opt.installed?.low ?? opt.low ?? ""))
  })

  it("a size from the URL (a shared link) counts as entered", () => {
    const catalog = getJobCatalog("roofing")
    const state = initialState("roofing", catalog, { size: "2020" })
    expect(state.sizeText).toBe("2,020")
    expect(state.sizeSource).toBe("url")
    expect(canEstimate(state, catalog)).toBe(true)
  })

  it("typed size outside the limits blocks the estimate with a message", () => {
    const catalog = getJobCatalog("flooring")
    expect(sizeError("flooring", "5", catalog)).toBeTruthy()
    expect(canEstimate(typed("flooring", "5"), catalog)).toBe(false)
    expect(sizeError("flooring", String(FLOORING_LIMITS.max + 1), catalog)).toBeTruthy()
    expect(sizeError("flooring", "640", catalog)).toBeNull()
  })
})

describe("possible extras (not in the range)", () => {
  it("noted, unsourced details never carry a dollar figure", () => {
    for (const job of JOBS) {
      for (const field of NOTED_FIELDS[job]) {
        const values = field.choices ? field.choices.map((c) => c.id) : ["0", "1", "3"]
        for (const v of values) {
          const text = field.extra(v)
          if (text) expect(text, job + "." + field.id + "=" + v).not.toMatch(/\$/)
        }
      }
    }
  })

  it("noted details are never sent to the engine and do not move the number", () => {
    const base = typed("roofing", "2020", { zip: "75214" })
    const changed: UiState = { ...base, noted: { ...base.noted } }
    for (const field of NOTED_FIELDS.roofing) {
      const last = field.choices ? field.choices[field.choices.length - 1].id : "3"
      changed.noted[field.id] = last
    }
    const q1 = apiParams(base).toString()
    const q2 = apiParams(changed).toString()
    expect(q2).toBe(q1)
    for (const field of NOTED_FIELDS.roofing) expect(q2).not.toContain(field.id + "=")
    expect(run(changed).low).toBe(run(base).low)
  })

  it("a second tear-off layer is sent as one layer and listed as a possible extra", () => {
    expect(engineTearOff("two-layers")).toBe("one-layer")
    const state = typed("roofing", "2020", { details: { ...typed("roofing", "1").details, tearOff: "two-layers" } })
    expect(apiParams(state).get("tearOff")).toBe("one-layer")
    const extras = possibleExtras(state, run(state), getJobCatalog("roofing")).map((l) => l.text)
    expect(extras.some((t) => /second old layer/i.test(t))).toBe(true)
  })

  it("decking hint dollar figure comes from the catalog with its source", () => {
    const catalog = getJobCatalog("roofing")
    const hint = catalog.details.find((d) => d.id === "decking")?.choices.find((c) => c.id === "replace")?.hint
    const extras = possibleExtras(typed("roofing", "2020"), null, catalog).map((l) => l.text)
    const deck = extras.find((t) => /roof deck/i.test(t))!
    if (hint) {
      expect(deck).toContain(hint)
      expect(deck).toContain(catalog.sources[0].publisher)
    } else expect(deck).not.toMatch(/\$/)
  })

  it("the result card renders the extras under the not-in-the-range heading, outside the range", () => {
    for (const job of JOBS) {
      const base = typed(job, job === "painting" ? "3" : "640", { zip: "30307" })
      // Pick a noted value that lists an extra (roofing always lists deck and flashing lines).
      const noted = { ...base.noted }
      for (const field of NOTED_FIELDS[job]) {
        const v = field.choices ? field.choices.map((c) => c.id).find((id) => field.extra(id)) : "2"
        if (v && field.extra(v)) { noted[field.id] = v; break }
      }
      const state = { ...base, noted }
      const html = card(state)
      expect(html).toContain("Possible extras (not in the range)")
      expect(html).toContain('data-testid="possible-extras"')
      expect(html).toContain("AI-assisted planning estimate, not a quote")
    }
  })

  it("we assumed lists engine defaults and noted defaults", () => {
    const state = typed("roofing", "2020")
    const rows = assumedRows(state, run(state), getJobCatalog("roofing")).map((r) => r.key)
    expect(rows).toContain("tearOff")
    expect(rows.length).toBeGreaterThan(1)
  })
})

describe("result card", () => {
  it("shows the typed size, the engine range and the level badge", () => {
    const state = typed("roofing", "2,020", { zip: "75214" })
    const result = run(state)
    const html = card(state)
    expect(html).toContain("2,020")
    expect(html).toContain("$" + fmt(result.low))
    expect(html).toContain("$" + fmt(result.high))
    expect(levelBadge(result).level).toBe("metro")
  })

  it("never shows a $0 part when the source publishes an installed figure with no split", () => {
    const state = typed("roofing", "2020", { option: "metal-standing-seam" })
    const result = run(state)
    const parts = splitParts(result.split)
    expect(parts.every((p) => p.high > 0)).toBe(true)
    expect(parts.map((p) => p.key)).toContain("i")
    expect(card(state)).not.toContain("$0 – $0")
  })

  it("national badge without a location", () => {
    const state = typed("flooring", "640")
    expect(levelBadge(run(state)).level).toBe("national")
  })
})

describe("helpers and parameters", () => {
  it("roof size helper matches the design worked example (2,400 sq ft, 2 stories, 440 garage, 1 ft, 6:12)", () => {
    const r = roofAreaFromHouse({ floorArea: 2400, stories: 2, garage: 440, overhang: 1, rise: 6 })
    expect(r.valid).toBe(true)
    expect(r.area).toBe(2020)
  })

  it("floor area adds rooms", () => {
    expect(floorAreaFromRooms([{ length: 12, width: 14 }, { length: 10, width: 10 }])).toBe(268)
  })

  it("painting: counted rooms use rooms mode; a measured list uses room-size mode with scope", () => {
    expect(paintingMode(null)).toBe("rooms")
    const rooms = [{ type: "bedroom" as const, length: "12", width: "12" }, { type: "kitchen" as const, length: "10", width: "14" }]
    expect(paintingMode(rooms)).toBe("room-size")
    const counted = apiParams(typed("painting", "3", { option: "kitchen" }))
    expect(counted.get("mode") ?? "rooms").toBe("rooms")
    expect(counted.toString()).toContain("kitchen")
    expect(counted.get("scope")).toBeNull()
    const measured = apiParams(typed("painting", "2", { rooms }))
    expect(measured.get("mode")).toBe("room-size")
  })

  it("share link carries the ZIP only when the visitor entered one, and never a default size", () => {
    const catalog = getJobCatalog("roofing")
    expect(shareParams(initialState("roofing", catalog), catalog).get("size")).toBeNull()
    expect(shareParams(typed("roofing", "2020"), catalog).get("zip")).toBeNull()
    expect(shareParams(typed("roofing", "2020", { zip: "75214" }), catalog).get("zip")).toBe("75214")
  })

  it("analytics never sends ZIP, city or other identifying fields", () => {
    const out = cleanParams({ job: "roofing", zip: "75214", city: "Dallas", state_code: "tx", size_bucket: "2000-2999", ip: "1.2.3.4" })
    expect(out.zip).toBeUndefined()
    expect(out.city).toBeUndefined()
    expect(out.ip).toBeUndefined()
    expect(out.job).toBe("roofing")
  })

  it("cost pages stay static: the server never reads searchParams, so no URL size is rendered on the server", async () => {
    const fs = await import("node:fs")
    for (const dir of ["roofing-cost", "interior-painting-cost", "flooring-cost"]) {
      expect(readFileSync("app/" + dir + "/page.tsx", "utf8"), dir).not.toContain("searchParams")
    }
    expect(readFileSync("components/estimator/estimator-page.tsx", "utf8")).toContain("initialState(job, catalog)")
  })

  it("page H1s use full search phrases", () => {
    expect(JOB_COPY.roofing.h1).toContain("Roof replacement cost")
    expect(JOB_COPY.painting.h1).toContain("Interior painting cost")
    expect(JOB_COPY.flooring.h1).toMatch(/Flooring (installation )?cost/)
  })

  it("size hints are only the allowed range", () => {
    expect(JOB_COPY.roofing.sizeHint).toBe("100 to 10,000 sq ft.")
    expect(JOB_COPY.painting.sizeHint).toBe("1 to 40 rooms.")
    expect(JOB_COPY.flooring.sizeHint).toBe("20 to 10,000 sq ft.")
    const estimator = readFileSync("components/estimator/estimator.tsx", "utf8")
    expect(estimator).not.toContain("Three things and you'll see a price")
    expect(estimator).not.toContain("Used only to pick local labor rates")
    expect(estimator).not.toContain("zip-hint")
  })
})

describe("result skeleton", () => {
  it("mirrors the loaded result card sections", () => {
    const html = renderToStaticMarkup(createElement(ResultSkeleton, { zip: "30307" }))
    expect(html).toContain("Estimated installed cost")
    expect(html).toContain("What makes up the range")
    expect(html).toContain("Included")
    expect(html).toContain("Not included")
    expect(html).toContain("We assumed")
    expect(html).toContain('class="acts"')
    expect(html).toContain("Loading local labor data for ZIP 30307")
  })
})

describe("review round 2 (#53)", () => {
  const sum = (r: ReturnType<typeof run>, end: "low" | "high") => r.split.materials[end] + r.split.labor[end] + r.split.installedNoSplit[end]

  it("8: the headline total is the sum of the rounded parts, for every job, with and without a ZIP", () => {
    const cases: UiState[] = []
    for (const zip of ["", "94110", "10001", "75214", "59801"]) {
      for (const option of getJobCatalog("roofing").options.map((o) => o.id)) cases.push(typed("roofing", "2020", { option, zip }))
      for (const option of getJobCatalog("flooring").options.map((o) => o.id)) cases.push(typed("flooring", "640", { option, zip }))
      for (const room of getJobCatalog("painting").rooms ?? []) for (const n of ["1", "4", "7"]) cases.push(typed("painting", n, { option: room.id, zip }))
    }
    let fixed = 0
    for (const state of cases) {
      const raw = run(state)
      const shown = reconcileResult(raw)
      expect(shown.low, JSON.stringify(apiParams(state).toString())).toBe(sum(raw, "low"))
      expect(shown.high).toBe(sum(raw, "high"))
      expect(Math.abs(shown.low - raw.low)).toBeLessThanOrEqual(20)
      if (shown.low !== raw.low || shown.high !== raw.high) fixed++
    }
    expect(fixed).toBeGreaterThan(0)
  })

  it("8: painting, 4 bedrooms in ZIP 94110: the headline matches paint + labor", () => {
    const state = typed("painting", "4", { option: "bedroom", zip: "94110" })
    const raw = run(state)
    const html = card(state)
    expect(html).toContain(moneyRange(sum(raw, "low"), sum(raw, "high")))
  })

  it("B2: an installed-only material shows no bar and no part tiles, and says so", () => {
    const html = card(typed("roofing", "2020", { option: "metal-standing-seam" }))
    expect(html).toContain("Source publishes an installed price only.")
    expect(html).not.toContain('class="bar"')
    expect(html).not.toContain('class="legend"')
    expect(html).not.toContain("$0 – $0")
  })

  it("B3: no ZIP nudge where a ZIP cannot change the price; the sentence sits by the basis line", () => {
    const seam = card(typed("roofing", "2020", { option: "metal-standing-seam" }))
    expect(seam).not.toContain("Add your ZIP code to use local labor rates")
    expect(seam).toMatch(/data-testid="basis-line">[^<]*ZIP won&#x27;t change this price/)
    const extras = possibleExtras(typed("roofing", "2020", { option: "metal-standing-seam" }), run(typed("roofing", "2020", { option: "metal-standing-seam" })), getJobCatalog("roofing"))
    expect(extras.some((line) => /ZIP code does not change/i.test(line.text))).toBe(false)
    const shingles = card(typed("roofing", "2020", { option: "asphalt-architectural" }))
    expect(shingles).toContain("Add your ZIP code to use local labor rates")
    expect(shingles).not.toContain("ZIP won&#x27;t change")
  })

  it("9: explains why the result's per-unit range differs from the picker's national range", () => {
    const catalog = getJobCatalog("roofing")
    const national = typed("roofing", "2020", { option: "asphalt-architectural" })
    const note = perUnitNote(national, reconcileResult(run(national)), catalog)
    expect(note).toMatch(/tear off/i)
    expect(note).toContain("$4–6")
    const local = typed("roofing", "2020", { option: "asphalt-architectural", zip: "94110" })
    expect(perUnitNote(local, reconcileResult(run(local)), catalog)).toMatch(/local labor rates for/)
    const roofOver = typed("roofing", "2020", { option: "asphalt-architectural", details: { ...national.details, tearOff: "none" } })
    expect(perUnitNote(roofOver, reconcileResult(run(roofOver)), catalog)).toBeNull()
    const bedrooms = typed("painting", "4", { option: "bedroom" })
    expect(perUnitNote(bedrooms, reconcileResult(run(bedrooms)), getJobCatalog("painting"))).toBeNull()
    const bedroomsSf = typed("painting", "4", { option: "bedroom", zip: "94110" })
    expect(perUnitNote(bedroomsSf, reconcileResult(run(bedroomsSf)), getJobCatalog("painting"))).toMatch(/local labor rates/)
    expect(card(local)).toContain('data-testid="per-unit-note"')
  })

  it("B1 and 7: no materials FAQ or empty-library line under the estimator; breadcrumb is Home / job", () => {
    const page = readFileSync("components/estimator/estimator-page.tsx", "utf8")
    expect(page).not.toContain("FaqSection")
    expect(page).not.toContain("library is unavailable")
    expect(page).not.toContain("No estimates in the library yet")
    expect(page).toContain('<Link href="/">Home</Link> / <Link href="/estimates">Cost estimates</Link> / {catalog.job.label}')
  })

  it("location notes (unknown ZIP) sit under the basis line, not in Possible extras", () => {
    const state = typed("roofing", "2020", { zip: "00000" })
    const result = run(state)
    expect(result.notes.some((n) => /ZCTA|ZIP/.test(n))).toBe(true)
    expect(possibleExtras(state, result, getJobCatalog("roofing")).some((l) => /ZCTA|ZIP 00000/.test(l.text))).toBe(false)
    expect(card(state)).toMatch(/data-testid="basis-note">[^<]*00000/)
    const paint = typed("painting", "4")
    expect(possibleExtras(paint, run(paint), getJobCatalog("painting")).some((l) => /minimum/i.test(l.text))).toBe(true)
  })

  it("hides the painting room-type note once the room list is used", () => {
    expect(readFileSync("components/estimator/estimator.tsx", "utf8")).toContain('source && !(job === "painting" && ui.rooms) ?')
  })
})
