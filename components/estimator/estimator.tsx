"use client"

/**
 * The phase 2 estimator (DESIGN.md sections 1-10, 15). One screen, three up-front fields, More details collapsed,
 * live result on desktop and an explicit "Show my estimate" on mobile. Calls /api/estimate only once the visitor
 * has given a size: a default size is never shown as if they entered it (section 15.3).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { FinancingCalculator } from "@/components/financing-calculator"
import { MobileSummaryBar } from "@/components/mobile-summary-bar"
import type { JobCatalog } from "@/lib/estimator/jobs"
import type { EstimateResult, RoomTypeKey } from "@/lib/estimator/types"
import { track } from "@/lib/estimator/analytics"
import {
  apiParams,
  assumedRows,
  canEstimate,
  shareParams,
  initialState,
  urlHasInputs,
  floorAreaFromRooms,
  floorRoomError,
  formatThousands,
  isFlatRoof,
  labelForRoom,
  moneyRange,
  normalizeZip,
  reconcileResult,
  NOTED_FIELDS,
  paintingMode,
  parseSize,
  PITCH_RISE,
  roofAreaFromHouse,
  roofAreaFromRects,
  roomListError,
  ROOF_TEAR_OFF_UI,
  shareUrl,
  sizeBucket,
  sizeError,
  summarySentence,
  unitHint,
  zipState,
  type RoomRow,
  type UiState,
} from "@/lib/estimator/ui"
import { planningInput } from "@/lib/planning"
import { fetchVizSession } from "@/lib/visualizer/client-session"
import { restoredState } from "@/lib/visualizer/inputs"
import { listHref } from "@/lib/saved-projects"
import type { ProjectType } from "@/lib/types"
import { JOB_COPY, OPTION_DESCRIPTIONS } from "./copy"
import { EmptyResult, ResultCard, ResultSkeleton } from "./result-card"
import "./estimator.css"

type Fetch = { status: "idle" } | { status: "loading" } | { status: "ok" } | { status: "error"; kind: "engine" | "network" }

export interface EstimatorProps {
  catalog: JobCatalog
  states: { abbr: string; name: string }[]
  initial: UiState
  initialResult: EstimateResult | null
  /** Rendered under the estimator in the 8-column content column (server content). */
  children?: ReactNode
  aside?: ReactNode
  priceMonth: string
  /** AI visualizer entry, only when VISUALIZER_ENABLED is on for this job (set by the server at render time). */
  viz?: { path: string } | null
}

export function Estimator({ catalog, states, initial, initialResult, children, aside, priceMonth, viz }: EstimatorProps) {
  const job = initial.job
  const copy = JOB_COPY[job]
  const [ui, setUi] = useState<UiState>(initial)
  const [result, setResult] = useState<EstimateResult | null>(initialResult ? reconcileResult(initialResult) : null)
  const [fetchState, setFetchState] = useState<Fetch>({ status: "idle" })
  const [sizeBlurred, setSizeBlurred] = useState(Boolean(initial.sizeText))
  const [zipBlurred, setZipBlurred] = useState(Boolean(initial.zip))
  const [fieldError, setFieldError] = useState<{ field: string; message: string } | null>(null)
  const [lookupFailed, setLookupFailed] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [showAllOptions, setShowAllOptions] = useState(false)
  const [helperOpen, setHelperOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [announce, setAnnounce] = useState("")
  const [backChip, setBackChip] = useState(false)
  const sizeRef = useRef<HTMLInputElement>(null)
  const zipRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const lastQuery = useRef<string>("")

  const ready = canEstimate(ui, catalog)
  const sizeMsg = sizeBlurred ? sizeError(job, ui.sizeText, catalog) : null
  const zipSt = zipState(ui.zip, zipBlurred)
  const query = useMemo(() => (ready ? apiParams(ui).toString() : ""), [ready, ui])

  useEffect(() => {
    track("estimator_view", { job })
  }, [job])

  // A shared link carries the visitor's inputs in the URL. The page itself is static, so read them here once.
  // With the visualizer on, a live session can bring back the visitor's own inputs (the URL wins, DESIGN 11.9).
  const urlRead = useRef(false)
  const [vizSession, setVizSession] = useState<{ live: boolean; hasPreviews: boolean }>({ live: false, hasPreviews: false })
  const vizPath = viz?.path ?? null
  useEffect(() => {
    let stop = false
    const apply = (state: UiState) => {
      setUi(state)
      setSizeBlurred(Boolean(state.sizeText))
      setZipBlurred(Boolean(state.zip))
    }
    const handle = setTimeout(() => {
      const params = Object.fromEntries(new URLSearchParams(window.location.search).entries())
      const fromUrl = urlHasInputs(params)
      if (fromUrl) apply(initialState(job, catalog, params))
      if (!vizPath) {
        urlRead.current = true
        return
      }
      void fetchVizSession().then((session) => {
        if (stop) return
        if (session) {
          const mine = session.photos.filter((p) => p.job === job)
          setVizSession({ live: true, hasPreviews: mine.some((p) => p.renders.length > 0) })
          const restored = fromUrl ? null : restoredState(job, catalog, session.inputs, params)
          if (restored) apply(restored)
        }
        urlRead.current = true
      })
    }, 0)
    return () => {
      stop = true
      clearTimeout(handle)
    }
  }, [job, catalog, vizPath])

  // Live pricing: debounce 300 ms after the last change, abort stale requests, time out after 5 s.
  useEffect(() => {
    if (!query || query === lastQuery.current) return
    const handle = setTimeout(() => {
      lastQuery.current = query
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      const timer = setTimeout(() => controller.abort(), 5000)
      setFetchState({ status: "loading" })
      fetch("/api/estimate?" + query, { signal: controller.signal })
        .then(async (response) => {
          const body = await response.json()
          if (response.status === 400) {
            setFieldError({ field: String(body.field ?? ""), message: String(body.error ?? "Check this field.") })
            setFetchState({ status: "ok" })
            return
          }
          if (!response.ok) throw new Error("engine")
          setFieldError(null)
          setLookupFailed(false)
          setResult(reconcileResult(body as EstimateResult))
          setFetchState({ status: "ok" })
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted && abortRef.current !== controller) return
          const params = new URLSearchParams(query)
          const hadLocation = params.has("zip") || params.has("city") || params.has("state")
          if (hadLocation) {
            // DESIGN section 6: a failed lookup falls back to the national average, with a Try again link.
            setLookupFailed(true)
            track("location_error", { job, kind: "lookup_failed" })
            params.delete("zip")
            params.delete("city")
            params.delete("state")
            fetch("/api/estimate?" + params.toString())
              .then((r) => (r.ok ? r.json() : Promise.reject(new Error("engine"))))
              .then((body) => {
                setResult(reconcileResult(body as EstimateResult))
                setFetchState({ status: "ok" })
              })
              .catch(() => setFetchState({ status: "error", kind: "network" }))
          } else {
            track("estimator_error", { job, kind: error instanceof Error ? error.message : "unknown" })
            setFetchState({ status: "error", kind: "engine" })
          }
        })
        .finally(() => clearTimeout(timer))
    }, 300)
    return () => clearTimeout(handle)
  }, [query, job])

  // Keep the address bar in sync with the inputs (only what the visitor entered), so reload and Copy link match.
  useEffect(() => {
    const handle = setTimeout(() => {
      if (typeof window === "undefined" || !urlRead.current) return
      const url = shareUrl(window.location.origin, catalog.job.pagePath, ui, catalog)
      if (url !== window.location.href) window.history.replaceState(null, "", url)
    }, 400)
    return () => clearTimeout(handle)
  }, [ui, catalog])

  // With a live visualizer session, save the visitor's own inputs with it (debounced) so they come back within 24 h.
  useEffect(() => {
    if (!vizSession.live || !canEstimate(ui, catalog)) return
    const handle = setTimeout(() => {
      const inputs = Object.fromEntries(shareParams(ui, catalog).entries())
      void fetch("/api/visualizer/inputs", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job, inputs }) }).catch(() => undefined)
    }, 1500)
    return () => clearTimeout(handle)
  }, [ui, catalog, vizSession.live, job])

  // Announce one summary sentence per settled change (debounced 800 ms), and report the shown estimate.
  useEffect(() => {
    if (!result || !ready) return
    const handle = setTimeout(() => {
      setAnnounce(summarySentence(result))
      track("estimate_shown", {
        job,
        option_id: result.option?.id ?? ui.option,
        size_bucket: sizeBucket(job, result.size.value),
        level: result.basis.level,
        state_code: result.location.state?.abbr,
      })
    }, 800)
    return () => clearTimeout(handle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result])

  const update = useCallback((patch: Partial<UiState>) => setUi((current) => ({ ...current, ...patch })), [])
  const setDetail = (id: string, value: string) => {
    track("estimator_field_change", { job, field: id, value_kind: "changed" })
    setUi((current) => ({ ...current, details: { ...current.details, [id]: value } }))
  }
  const setNoted = (id: string, value: string) => {
    track("estimator_field_change", { job, field: id, value_kind: "changed" })
    setUi((current) => ({ ...current, noted: { ...current.noted, [id]: value } }))
  }

  function focusField(fieldId: string) {
    track("assumption_change_click", { job, assumption_key: fieldId.replace(/^f-/, "") })
    setMoreOpen(true)
    if (fieldId === "f-option") {
      document.getElementById("f-option")?.scrollIntoView({ block: "center" })
      ;(document.querySelector("#f-option input:checked") as HTMLInputElement | null)?.focus()
    } else {
      requestAnimationFrame(() => {
        const el = document.getElementById(fieldId)
        el?.scrollIntoView({ block: "center" })
        ;(el?.querySelector("input:checked, input, select") as HTMLElement | null)?.focus()
      })
    }
    if (window.matchMedia("(max-width: 1023px)").matches) setBackChip(true)
  }

  function onShowEstimate(event?: React.FormEvent) {
    event?.preventDefault()
    setSizeBlurred(true)
    setZipBlurred(true)
    const err = sizeError(job, ui.sizeText, catalog) || (!ui.sizeText.trim() ? copy.sizeLabel + " is needed for an estimate." : null)
    if (err) {
      sizeRef.current?.focus()
      return
    }
    if (zipState(ui.zip, true) === "invalid") {
      zipRef.current?.focus()
      return
    }
    document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  async function onCopy() {
    const url = shareUrl(window.location.origin, catalog.job.pagePath, ui, catalog)
    track("result_action", { job, action: "copy_link" })
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 4000)
    } catch {
      window.prompt("Copy this link", url)
    }
  }

  const materialsHref = useMemo(() => {
    if (!result) return null
    const legacy = catalog.job.legacyType as ProjectType
    let size = result.size.value
    if (job === "painting") {
      if (!ui.rooms || paintingMode(ui.rooms) !== "room-size") return null
      size = ui.rooms.reduce((sum, row) => sum + (parseSize(row.length) ?? 0) * (parseSize(row.width) ?? 0), 0)
    }
    try {
      return listHref(planningInput({ type: legacy, size, placeId: "national", tier: "midrange" }))
    } catch {
      return null
    }
  }, [result, ui.rooms, job, catalog.job.legacyType])

  const sizeEntered = ready
  const sizeInvalid = Boolean(sizeMsg) || (fieldError?.field === "size" && Boolean(fieldError))
  const dim = Boolean(result) && (sizeInvalid || zipSt === "invalid")
  const options = catalog.options
  const visibleIds = copy.visible
  const optionList =
    job === "painting"
      ? (catalog.rooms ?? []).map((room) => ({ id: room.id as string, label: room.label, hint: unitHint(room.perRoom.low, room.perRoom.high) + " / room" }))
      : options.map((option) => ({ id: option.id, label: option.label, hint: unitHint(option.perUnit.low, option.perUnit.high) + " / sq ft" }))
  const shown = showAllOptions ? optionList : optionList.filter((o) => visibleIds.includes(o.id) || o.id === ui.option)
  const hiddenCount = optionList.length - shown.length
  const source = catalog.sources[0]
  const assumed = assumedRows(ui, result, catalog)
  const resultIsCurrent = Boolean(result) && ready

  return (
    <div className="est">
      <div className="wrap">
        <div className="g12">
          <div className="s5">
            <form className="card form-card" noValidate aria-labelledby="ftitle" action={catalog.job.pagePath} method="get" onSubmit={onShowEstimate}>
              <h2 id="ftitle">{copy.formTitle}</h2>
              <p className="sub">Three things and you&apos;ll see a price. Everything else is optional.</p>

              {/* 1. Size */}
              {job === "painting" ? (
                <div className="field" id="f-size">
                  <label className="label" htmlFor="size">{copy.sizeLabel}</label>
                  <div className={"ig stepper" + (sizeInvalid ? " err" : "")}>
                    <button
                      type="button"
                      className="step"
                      aria-label="One fewer room"
                      disabled={!ui.sizeText || (parseSize(ui.sizeText) ?? 0) <= 1 || Boolean(ui.rooms)}
                      onClick={() => {
                        const n = Math.max(1, (parseSize(ui.sizeText) ?? 1) - 1)
                        update({ sizeText: String(n), sizeSource: "typed" })
                        setSizeBlurred(true)
                      }}
                    >
                      −
                    </button>
                    <input
                      ref={sizeRef}
                      id="size"
                      name="size"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      placeholder={copy.sizePlaceholder}
                      value={ui.sizeText}
                      readOnly={Boolean(ui.rooms)}
                      aria-invalid={sizeInvalid || undefined}
                      aria-describedby={"size-hint" + (sizeMsg ? " size-err" : "")}
                      onChange={(e) => update({ sizeText: e.target.value.replace(/[^\d]/g, "").slice(0, 2), sizeSource: e.target.value ? "typed" : null })}
                      onBlur={() => setSizeBlurred(true)}
                    />
                    <button
                      type="button"
                      className="step"
                      aria-label="One more room"
                      disabled={(parseSize(ui.sizeText) ?? 0) >= catalog.size.max || Boolean(ui.rooms)}
                      onClick={() => {
                        const n = Math.min(catalog.size.max, (parseSize(ui.sizeText) ?? 0) + 1)
                        update({ sizeText: String(n), sizeSource: "typed" })
                        setSizeBlurred(true)
                      }}
                    >
                      +
                    </button>
                    <span className="sfx">rooms</span>
                  </div>
                  {sizeMsg ? <p className="msg err" role="alert" id="size-err"><span className="ic">!</span>{sizeMsg}</p> : null}
                  <p className="hint" id="size-hint">{copy.sizeHint} 1 to {catalog.size.max} rooms.</p>
                  {ui.rooms ? (
                    <span className="chip">
                      Using your room list ({ui.rooms.length} {ui.rooms.length === 1 ? "room" : "rooms"})
                      <button type="button" className="linkbtn" onClick={() => setHelperOpen(true)}>Edit</button>
                      <button type="button" className="linkbtn" onClick={() => update({ rooms: null })}>Clear</button>
                    </span>
                  ) : null}
                  <button type="button" className="linkbtn" aria-expanded={helperOpen} aria-controls="size-helper" onClick={() => { setHelperOpen((v) => !v); track(helperOpen ? "size_helper_cancel" : "size_helper_open", { job, mode: "rooms" }) }}>
                    {copy.helperLink} {helperOpen ? "▴" : "▾"}
                  </button>
                  {helperOpen ? (
                    <PaintRoomsHelper
                      rooms={ui.rooms ?? [{ type: (ui.option as RoomTypeKey) || "bedroom", length: "", width: "" }]}
                      roomTypes={(catalog.rooms ?? []).map((r) => ({ id: r.id, label: r.label }))}
                      onUse={(rows) => {
                        update({ rooms: rows, sizeText: String(rows.length), sizeSource: "helper" })
                        setSizeBlurred(true)
                        setHelperOpen(false)
                        track("size_helper_use", { job, mode: "rooms" })
                        requestAnimationFrame(() => sizeRef.current?.focus())
                      }}
                      onCancel={() => {
                        setHelperOpen(false)
                        track("size_helper_cancel", { job, mode: "rooms" })
                        sizeRef.current?.focus()
                      }}
                    />
                  ) : null}
                </div>
              ) : (
                <div className="field" id="f-size">
                  <label className="label" htmlFor="size">{copy.sizeLabel}</label>
                  <div className={"ig" + (sizeInvalid ? " err" : "")}>
                    <input
                      ref={sizeRef}
                      id="size"
                      name="size"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      placeholder={copy.sizePlaceholder}
                      value={ui.sizeText}
                      aria-invalid={sizeInvalid || undefined}
                      aria-describedby={"size-hint" + (sizeMsg ? " size-err" : "")}
                      onChange={(e) => update({ sizeText: e.target.value, sizeSource: e.target.value.trim() ? "typed" : null, floorRooms: 0 })}
                      onBlur={() => {
                        setSizeBlurred(true)
                        const v = parseSize(ui.sizeText)
                        if (v != null && Number.isInteger(v)) update({ sizeText: formatThousands(v) })
                      }}
                    />
                    <span className="sfx">sq ft</span>
                  </div>
                  {sizeMsg || fieldError?.field === "size" ? (
                    <p className="msg err" role="alert" id="size-err"><span className="ic">!</span>{sizeMsg ?? fieldError?.message}</p>
                  ) : null}
                  <p className="hint" id="size-hint">{copy.sizeHint}</p>
                  {ui.sizeSource === "helper" ? (
                    <span className="chip">
                      From the size helper
                      <button type="button" className="linkbtn" onClick={() => setHelperOpen(true)}>Edit</button>
                    </span>
                  ) : null}
                  <button type="button" className="linkbtn" aria-expanded={helperOpen} aria-controls="size-helper" onClick={() => { setHelperOpen((v) => !v); track(helperOpen ? "size_helper_cancel" : "size_helper_open", { job, mode: job === "roofing" ? "floor_area" : "rooms" }) }}>
                    {copy.helperLink} {helperOpen ? "▴" : "▾"}
                  </button>
                  {helperOpen && job === "roofing" ? (
                    <RoofSizeHelper
                      steep={isFlatRoof(ui.option) ? "flat" : ui.noted.steep ?? "standard"}
                      onUse={(area, steep) => {
                        update({ sizeText: formatThousands(area), sizeSource: "helper", noted: { ...ui.noted, ...(steep !== "flat" ? { steep } : {}) } })
                        setSizeBlurred(true)
                        setHelperOpen(false)
                        track("size_helper_use", { job, mode: "floor_area" })
                        requestAnimationFrame(() => sizeRef.current?.focus())
                      }}
                      onCancel={() => {
                        setHelperOpen(false)
                        sizeRef.current?.focus()
                      }}
                    />
                  ) : null}
                  {helperOpen && job === "flooring" ? (
                    <FloorAreaHelper
                      onUse={(area, rooms) => {
                        update({ sizeText: formatThousands(area), sizeSource: "helper", floorRooms: rooms })
                        setSizeBlurred(true)
                        setHelperOpen(false)
                        track("size_helper_use", { job, mode: "rooms" })
                        requestAnimationFrame(() => sizeRef.current?.focus())
                      }}
                      onCancel={() => {
                        setHelperOpen(false)
                        sizeRef.current?.focus()
                      }}
                    />
                  ) : null}
                </div>
              )}

              {/* 2. Primary option */}
              <fieldset className="field" id="f-option">
                <legend className="label">{copy.optionLegend}</legend>
                {job === "painting" && ui.rooms ? (
                  <p className="hint">Priced from your room list. <button type="button" className="linkbtn sm" onClick={() => setHelperOpen(true)}>Edit rooms</button></p>
                ) : (
                  <>
                    <div className="rcards" role="radiogroup" aria-label={copy.optionLegend}>
                      {shown.map((option) => (
                        <label key={option.id} className={"rc" + (ui.option === option.id ? " on" : "")}>
                          <input
                            type="radio"
                            name={job === "painting" ? "type" : "mat"}
                            value={option.id}
                            checked={ui.option === option.id}
                            onChange={() => {
                              update({ option: option.id })
                              track("estimator_field_change", { job, field: "option", value_kind: "changed", option_id: option.id })
                            }}
                          />
                          <span className="dot" aria-hidden="true" />
                          <span>
                            <span className="t">{option.label}</span>
                            {OPTION_DESCRIPTIONS[option.id] ? <span className="d">{OPTION_DESCRIPTIONS[option.id]}</span> : null}
                            <span className="p">{option.hint}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    {hiddenCount > 0 || showAllOptions ? (
                      <button type="button" className="linkbtn sm" aria-expanded={showAllOptions} onClick={() => setShowAllOptions((v) => !v)}>
                        {showAllOptions ? "Show fewer" : "Show " + hiddenCount + " more " + (job === "painting" ? "room types" : "materials")} {showAllOptions ? "▴" : "▾"}
                      </button>
                    ) : null}
                  </>
                )}
                {source && !(job === "painting" && ui.rooms) ? <p className="src-note">{copy.optionNote(source.publisher, readable(source.retrieved))}</p> : null}
              </fieldset>

              {/* 3. Location */}
              <LocationField
                ui={ui}
                states={states}
                zipRef={zipRef}
                zipSt={zipSt}
                result={resultIsCurrent ? result : null}
                lookupFailed={lookupFailed}
                trade={copy.trade}
                onZip={(zip) => update({ zip, ...(zip.length === 5 ? {} : {}) })}
                onZipBlur={() => setZipBlurred(true)}
                onMode={(locMode) => update({ locMode, ...(locMode === "zip" ? { city: "" } : { zip: "" }) })}
                onCity={(city) => update({ city })}
                onState={(state) => update({ state })}
                onRetry={() => {
                  lastQuery.current = ""
                  setLookupFailed(false)
                  setUi((c) => ({ ...c }))
                }}
                job={job}
              />

              {/* More details */}
              <details
                className="more"
                open={moreOpen}
                onToggle={(e) => {
                  const open = (e.currentTarget as HTMLDetailsElement).open
                  setMoreOpen(open)
                  if (open) track("more_details_open", { job })
                }}
              >
                <summary>
                  <span>
                    <span className="st">More details <span className="opt" style={{ fontWeight: 500, color: "var(--ink-mute)" }}>(optional)</span></span>
                    <span className="sa">{assumed.length ? "Assumes: " + assumed.map((a) => a.text.replace(/^[^:]+: /, "")).join(" · ") : "Change the details behind the estimate"}</span>
                  </span>
                  <span className="chev" aria-hidden="true">▾</span>
                </summary>
                <div className="body">
                  {catalog.details.map((detail) => {
                    if (detail.id === "scope" && paintingMode(ui.rooms) !== "room-size") {
                      return (
                        <div className="field" id="f-scope" key={detail.id}>
                          <span className="label">What to paint</span>
                          <p className="hint">Room-type prices are the source&apos;s average for painting each kind of room. To choose walls only or walls, ceilings and trim, list your rooms with their sizes.</p>
                        </div>
                      )
                    }
                    const choices =
                      job === "roofing" && detail.id === "tearOff"
                        ? ROOF_TEAR_OFF_UI.map((c) => ({ id: c.id as string, label: c.label as string, small: "small" in c ? (c.small as string) : undefined, hint: "" }))
                        : detail.choices.map((c) => ({ id: c.id, label: c.label, small: undefined as string | undefined, hint: c.hint }))
                    const label = detail.id === "scope" ? "What to paint" : detail.label
                    const value = ui.details[detail.id] ?? detail.default
                    const hint = detail.choices.find((c) => c.id === (detail.id === "tearOff" && value === "two-layers" ? "one-layer" : value))?.hint
                    return (
                      <fieldset className="field" id={"f-" + detail.id} key={detail.id}>
                        <legend className="label">
                          {label}
                          {detail.id === "tearOff" && value === "two-layers" ? <span className="flag">2nd layer noted, not priced</span> : null}
                        </legend>
                        <div className={"seg" + (choices.length > 2 ? " stack" : "")}>
                          {choices.map((choice) => (
                            <label key={choice.id} className={value === choice.id ? "on" : ""}>
                              <input type="radio" name={detail.id} value={choice.id} checked={value === choice.id} onChange={() => setDetail(detail.id, choice.id)} />
                              {choice.label}
                              {choice.small ? <small>{choice.small}</small> : null}
                            </label>
                          ))}
                        </div>
                        {hint ? <p className="hint">{hint} ({source?.publisher}).</p> : null}
                        {detail.id === "tearOff" ? <p className="hint">Many cities allow at most two layers on a roof.</p> : null}
                      </fieldset>
                    )
                  })}
                  {NOTED_FIELDS[job].filter((f) => f.kind === "seg").map((field) => {
                    if (field.id === "steep" && isFlatRoof(ui.option)) {
                      return <p className="hint field" key={field.id}>Flat roof materials assume a flat roof (up to 2/12).</p>
                    }
                    const value = ui.noted[field.id] ?? field.default
                    return (
                      <fieldset className="field" id={"f-" + field.id} key={field.id}>
                        <legend className="label">
                          {field.label}
                          <span className="flag">noted, not priced</span>
                        </legend>
                        <div className={"seg" + ((field.choices?.length ?? 0) === 4 ? " wrap2" : (field.choices?.length ?? 0) > 2 ? " stack" : "")}>
                          {field.choices!.map((choice) => (
                            <label key={choice.id} className={value === choice.id ? "on" : ""}>
                              <input type="radio" name={field.id} value={choice.id} checked={value === choice.id} onChange={() => setNoted(field.id, choice.id)} />
                              {choice.label}
                              {choice.small ? <small>{choice.small}</small> : null}
                            </label>
                          ))}
                        </div>
                        {field.hint ? <p className="hint">{field.hint}</p> : null}
                      </fieldset>
                    )
                  })}
                  {NOTED_FIELDS[job].some((f) => f.kind === "count") ? (
                    <div className="field">
                      <div className="row2">
                        {NOTED_FIELDS[job].filter((f) => f.kind === "count").map((field) => (
                          <div key={field.id} id={"f-" + field.id}>
                            <label className="label" htmlFor={"n-" + field.id}>
                              {field.label}
                              <span className="flag">not priced</span>
                            </label>
                            <div className="ig small">
                              <input
                                id={"n-" + field.id}
                                name={field.id}
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={ui.noted[field.id] ?? field.default}
                                onChange={(e) => {
                                  const n = Math.min(field.max ?? 40, Number(e.target.value.replace(/\D/g, "") || 0))
                                  setNoted(field.id, String(n))
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="hint">{job === "roofing" ? "Flashing around these is listed under possible extras." : "Listed under possible extras."}</p>
                    </div>
                  ) : null}
                  <p className="hint field">
                    <a className="linkbtn sm" href={"/workspace?type=" + catalog.job.legacyType}>Advanced: sketch your layout</a>
                  </p>
                </div>
              </details>
              <button type="submit" className="btn pri block mobile-only" style={{ marginTop: 24 }}>
                Show my estimate ↓
              </button>
            </form>
          </div>

          <div className="s7 sticky" aria-live="off">
            <div className="sr-only" aria-live="polite" role="status">{announce}</div>
            {!sizeEntered && !result ? (
              <EmptyResult state={ui} catalog={catalog} message={sizeBlurred && sizeMsg ? "Fix the highlighted fields. Your estimate appears as soon as the size is valid." : undefined} />
            ) : !sizeEntered && result && !sizeInvalid ? (
              <EmptyResult state={ui} catalog={catalog} />
            ) : fetchState.status === "error" && fetchState.kind === "engine" ? (
              <section className="card result" id="result">
                <p className="msg err" role="alert"><span className="ic">!</span>Something went wrong working out this estimate. Your inputs are saved.</p>
                <button type="button" className="linkbtn" onClick={() => { lastQuery.current = ""; setUi((c) => ({ ...c })) }}>Try again</button>
              </section>
            ) : !result ? (
              <ResultSkeleton zip={/^\d{5}$/.test(ui.zip) ? ui.zip : undefined} />
            ) : (
              <ResultCard
                state={ui}
                result={result}
                catalog={catalog}
                updating={fetchState.status === "loading"}
                dim={dim}
                dimMessage={sizeInvalid ? "Fix the highlighted fields. Your last estimate comes back as soon as the size is valid." : zipSt === "invalid" ? "Fix the ZIP to update." : undefined}
                onChange={focusField}
                onAddZip={() => {
                  update({ locMode: "zip" })
                  zipRef.current?.focus()
                }}
                copied={copied}
                actions={{
                  materialsHref,
                  materialsFallback:
                    job === "painting" ? (
                      <button type="button" className="btn pri" onClick={() => { setHelperOpen(true); document.getElementById("f-size")?.scrollIntoView({ block: "center" }) }}>
                        List room sizes for a materials list
                      </button>
                    ) : null,
                  quoteHref: "/quote-checker?type=" + catalog.job.legacyType,
                  copyLabel: /^\d{5}$/.test(ui.zip) && ui.locMode === "zip" ? "Copy link (includes ZIP)" : "Copy link",
                  onCopy,
                  visualizer: vizPath ? (
                    <div className="vgen" data-testid="viz-entry">
                      <a className="btn sec block" rel="nofollow" href={vizHref(vizPath, ui, catalog)}>
                        {vizSession.hasPreviews ? "See your saved previews" : "See it on your home (AI preview) →"}
                      </a>
                      {vizSession.hasPreviews ? (
                        <a className="btn sec" rel="nofollow" href={vizHref(vizPath, ui, catalog, "share=1")}>Share previews</a>
                      ) : null}
                    </div>
                  ) : undefined,
                }}
              />
            )}
          </div>
        </div>
      </div>

      <div className="wrap" style={{ marginTop: 56 }}>
        <div className="g12 content">
          <div className="s8" style={{ display: "grid", gap: 40, alignContent: "start" }}>
            {children}
            <details className="card" style={{ padding: 20 }} data-testid="financing-panel">
              <summary style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 44, cursor: "pointer", fontWeight: 700, fontSize: 18 }}>
                Paying over time?
                <span className="chev" aria-hidden="true">▾</span>
              </summary>
              <div style={{ marginTop: 12 }}>
                {result && ready ? (
                  <FinancingCalculator
                    key={result.low + "-" + result.high}
                    mode="compact"
                    materialsSubtotal={Math.round((result.low + result.high) / 2 / 10) * 10}
                    costHint={"Starts at the middle of your installed estimate (" + moneyRange(result.low, result.high) + "). Change it if you want a different amount."}
                  />
                ) : (
                  <p className="hint">Get an estimate above and this starts from the middle of your installed range.</p>
                )}
              </div>
            </details>
          </div>
          {aside ? <aside className="s4">{aside}</aside> : null}
        </div>
      </div>

      {result && ready && !dim ? (
        <MobileSummaryBar label="Your estimate" value={moneyRange(result.low, result.high)} href="#result" action="See details ↓" testId="estimator-mobile-bar" />
      ) : null}
      {backChip ? (
        <button
          type="button"
          className="back-chip"
          onClick={() => {
            setBackChip(false)
            document.getElementById("result")?.scrollIntoView({ block: "start" })
          }}
        >
          Back to my estimate ↓
        </button>
      ) : null}
      <noscript>
        <p className="wrap hint">Price month: {priceMonth}.</p>
      </noscript>
    </div>
  )
}

function readable(iso: string): string {
  const d = new Date(iso + "T12:00:00Z")
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

// --------------------------------------------------------------------------------------------------- location

function LocationField({
  ui,
  states,
  zipRef,
  zipSt,
  result,
  lookupFailed,
  trade,
  onZip,
  onZipBlur,
  onMode,
  onCity,
  onState,
  onRetry,
  job,
}: {
  ui: UiState
  states: { abbr: string; name: string }[]
  zipRef: React.RefObject<HTMLInputElement | null>
  zipSt: ReturnType<typeof zipState>
  result: EstimateResult | null
  lookupFailed: boolean
  trade: string
  onZip: (zip: string) => void
  onZipBlur: () => void
  onMode: (mode: "zip" | "city") => void
  onCity: (city: string) => void
  onState: (state: string) => void
  onRetry: () => void
  job: string
}) {
  const loc = result?.location
  const notFound = loc?.status === "not_found"
  let msg: { kind: "ok" | "warn" | "err"; text: string } | null = null
  if (ui.locMode === "zip") {
    if (zipSt === "invalid") msg = { kind: "err", text: "Enter all 5 digits of your ZIP code." }
    else if (lookupFailed) msg = { kind: "warn", text: "We couldn't load local prices right now. Showing the national average." }
    else if (zipSt === "complete" && loc && loc.zip === ui.zip) {
      if (notFound) msg = { kind: "warn", text: "We couldn't find ZIP " + ui.zip + ". Check the number, or pick your state below." }
      else if (loc.cbsa?.type === "metro" && result?.basis.level === "metro") msg = { kind: "ok", text: loc.cbsa.title + " metro area. Local labor rates on." }
      else if (loc.cbsa) msg = { kind: "ok", text: loc.cbsa.title + (loc.cbsa.type === "metro" ? " metro area." : " area.") + (result?.basis.level === "state" ? " Using " + (loc.state?.name ?? "state") + " labor rates." : "") }
      else if (loc.state) msg = { kind: "ok", text: loc.state.name + ". Using state labor rates." }
    }
  }
  const igClass = "ig zip-ig" + (zipSt === "invalid" ? " err" : msg?.kind === "warn" ? " warn" : msg?.kind === "ok" ? " ok" : "")
  useEffect(() => {
    if (zipSt === "invalid") track("location_error", { job, kind: "invalid" })
    if (notFound) track("location_error", { job, kind: "unknown_zip" })
  }, [zipSt, notFound, job])
  useEffect(() => {
    if (result) track("location_resolved", { job, level: result.basis.level, method: result.location.status === "not_found" ? "none" : result.location.status, state_code: result.location.state?.abbr })
  }, [result, job])

  return (
    <div className="field" id="f-location">
      {ui.locMode === "zip" ? (
        <>
          <label className="label" htmlFor="zip">ZIP code <span className="opt">(for local prices)</span></label>
          <div className={igClass}>
            <input
              ref={zipRef}
              id="zip"
              name="zip"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              autoComplete="postal-code"
              placeholder="e.g. 30307"
              value={ui.zip}
              aria-invalid={zipSt === "invalid" || undefined}
              aria-describedby="zip-hint"
              onChange={(e) => onZip(normalizeZip(e.target.value))}
              onBlur={onZipBlur}
            />
          </div>
          {msg ? (
            <p className={"msg " + msg.kind} role={msg.kind === "err" ? "alert" : "status"}>
              <span className="ic">{msg.kind === "ok" ? "✓" : "!"}</span>
              {msg.text}
              {lookupFailed ? <button type="button" className="linkbtn sm" onClick={onRetry} style={{ marginLeft: 6 }}>Try again</button> : null}
            </p>
          ) : null}
          {notFound || ui.state ? <StateSelect states={states} value={ui.state} onChange={onState} id="state-zip" /> : null}
          <p className="hint" id="zip-hint">Used only to pick local labor rates for {trade}. Skip it to see the national average.</p>
          <button type="button" className="linkbtn sm" onClick={() => onMode("city")}>No ZIP? Use a city or state</button>
        </>
      ) : (
        <>
          <CityCombobox value={ui.city} onChange={onCity} onNotFound={() => track("location_error", { job, kind: "city_not_found" })} />
          <StateSelect states={states} value={ui.state} onChange={onState} id="state-city" />
          <button type="button" className="linkbtn sm" onClick={() => onMode("zip")}>Use a ZIP code instead</button>
        </>
      )}
    </div>
  )
}

function StateSelect({ states, value, onChange, id }: { states: { abbr: string; name: string }[]; value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div style={{ marginTop: 12 }}>
      <label className="label" htmlFor={id}>State</label>
      <div className="ig small">
        <select id={id} name="state" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose a state</option>
          {states.map((s) => (
            <option key={s.abbr} value={s.abbr}>{s.name}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

function CityCombobox({ value, onChange, onNotFound }: { value: string; onChange: (v: string) => void; onNotFound: () => void }) {
  const [text, setText] = useState(value)
  const [items, setItems] = useState<{ label: string }[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    if (text.trim().length < 2 || text === value) return
    const controller = new AbortController()
    const handle = setTimeout(() => {
      fetch("/api/estimate?cities=" + encodeURIComponent(text), { signal: controller.signal })
        .then((r) => r.json())
        .then((body: { cities?: { label: string }[] }) => {
          setItems((body.cities ?? []).slice(0, 8))
          setOpen(true)
          setActive(-1)
        })
        .catch(() => undefined)
    }, 200)
    return () => {
      clearTimeout(handle)
      controller.abort()
    }
  }, [text, value])
  const pick = (label: string) => {
    setText(label)
    onChange(label)
    setOpen(false)
    setMissing(false)
  }
  return (
    <div className="combo">
      <label className="label" htmlFor="city">City</label>
      <div className="ig small">
        <input
          id="city"
          name="city"
          role="combobox"
          aria-expanded={open}
          aria-controls="city-list"
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? "city-opt-" + active : undefined}
          autoComplete="off"
          placeholder="e.g. Plano, TX"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setMissing(false)
          }}
          onKeyDown={(e) => {
            if (!open) return
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(items.length - 1, a + 1)) }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
            if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active].label) }
            if (e.key === "Escape") setOpen(false)
          }}
          onBlur={() => {
            setTimeout(() => setOpen(false), 150)
            if (text.trim() && text !== value) {
              const hit = items.find((i) => i.label.toLowerCase() === text.trim().toLowerCase())
              if (hit) pick(hit.label)
              else {
                setMissing(true)
                onNotFound()
                document.getElementById("state-city")?.focus()
              }
            }
          }}
        />
      </div>
      {open && items.length > 0 ? (
        <ul id="city-list" role="listbox">
          {items.map((item, index) => (
            <li key={item.label} id={"city-opt-" + index} role="option" aria-selected={index === active} onMouseDown={() => pick(item.label)}>
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
      {missing ? <p className="msg warn" role="status"><span className="ic">!</span>We don&apos;t have &quot;{text}&quot; in our city list. Pick your state instead.</p> : null}
    </div>
  )
}

// ------------------------------------------------------------------------------------------------ size helpers

function HelperShell({ title, children, onUse, useLabel, disabled, onCancel }: { title: string; children: ReactNode; onUse: () => void; useLabel: string; disabled: boolean; onCancel: () => void }) {
  const headRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headRef.current?.focus(), [])
  return (
    <div className="helper" id="size-helper" role="group" aria-labelledby="helper-title">
      <h3 id="helper-title" tabIndex={-1} ref={headRef}>{title}</h3>
      {children}
      <div className="acts">
        <button type="button" className="btn pri sm" disabled={disabled} onClick={onUse}>{useLabel}</button>
        <button type="button" className="btn sec sm" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

function NumBox({ id, label, value, onChange, suffix }: { id: string; label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="ig small">
        <input id={id} type="text" inputMode="numeric" pattern="[0-9]*" value={value} onChange={(e) => onChange(e.target.value)} />
        {suffix ? <span className="sfx">{suffix}</span> : null}
      </div>
    </div>
  )
}

function RoofSizeHelper({ steep, onUse, onCancel }: { steep: string; onUse: (area: number, steep: string) => void; onCancel: () => void }) {
  const [mode, setMode] = useState<"house" | "measure">("house")
  const [floor, setFloor] = useState("")
  const [stories, setStories] = useState("1")
  const [garage, setGarage] = useState("")
  const [rects, setRects] = useState([{ l: "", w: "" }])
  const [band, setBand] = useState(steep)
  const [overhang, setOverhang] = useState("1")
  const rise = PITCH_RISE[band] ?? 6
  const calc =
    mode === "house"
      ? parseSize(floor) != null && (parseSize(floor) as number) >= 200
        ? roofAreaFromHouse({ floorArea: parseSize(floor) as number, stories: Number(stories), garage: parseSize(garage) ?? 0, overhang: Number(overhang), rise })
        : null
      : rects.every((r) => parseSize(r.l) && parseSize(r.w))
        ? roofAreaFromRects(rects.map((r) => ({ length: parseSize(r.l) as number, width: parseSize(r.w) as number })), Number(overhang), rise)
        : null
  return (
    <HelperShell title="Work out your roof size" useLabel={calc?.valid ? "Use " + formatThousands(calc.area) + " sq ft" : "Use this size"} disabled={!calc?.valid} onUse={() => calc && onUse(calc.area, band)} onCancel={onCancel}>
      <div className="seg" style={{ marginTop: 14 }} role="radiogroup" aria-label="How to measure">
        <label className={mode === "house" ? "on" : ""}><input type="radio" name="rmode" checked={mode === "house"} onChange={() => setMode("house")} />Home&apos;s floor area</label>
        <label className={mode === "measure" ? "on" : ""}><input type="radio" name="rmode" checked={mode === "measure"} onChange={() => setMode("measure")} />Measurements</label>
      </div>
      {mode === "house" ? (
        <>
          <NumBox id="h-floor" label="Finished floor area" value={floor} onChange={setFloor} suffix="sq ft" />
          <fieldset className="field">
            <legend className="label">Stories</legend>
            <div className="seg">
              {["1", "1.5", "2", "3"].map((s) => (
                <label key={s} className={stories === s ? "on" : ""}><input type="radio" name="hst" checked={stories === s} onChange={() => setStories(s)} />{s}</label>
              ))}
            </div>
          </fieldset>
          <NumBox id="h-garage" label="Attached garage or porch under the same roof (optional)" value={garage} onChange={setGarage} suffix="sq ft" />
        </>
      ) : (
        <>
          {rects.map((r, i) => (
            <div className="field" key={i}>
              <span className="label">Section {i + 1} (length × width)</span>
              <div className="row-x">
                <div className="ig small"><input aria-label={"Section " + (i + 1) + " length in feet"} inputMode="numeric" value={r.l} onChange={(e) => setRects(rects.map((x, j) => (j === i ? { ...x, l: e.target.value } : x)))} /><span className="sfx">ft</span></div>
                <span className="x">×</span>
                <div className="ig small"><input aria-label={"Section " + (i + 1) + " width in feet"} inputMode="numeric" value={r.w} onChange={(e) => setRects(rects.map((x, j) => (j === i ? { ...x, w: e.target.value } : x)))} /><span className="sfx">ft</span></div>
              </div>
            </div>
          ))}
          <button type="button" className="linkbtn sm" onClick={() => setRects([...rects, { l: "", w: "" }])}>Add another section</button>
        </>
      )}
      {steep !== "flat" ? (
        <fieldset className="field">
          <legend className="label">How steep is the roof?</legend>
          <div className="seg wrap2">
            {[["low", "Low", "up to 4/12"], ["standard", "Standard", "5–6/12"], ["steep", "Steep", "7–9/12"], ["very-steep", "Very steep", "10/12+"]].map(([id, label, small]) => (
              <label key={id} className={band === id ? "on" : ""}><input type="radio" name="hband" checked={band === id} onChange={() => setBand(id)} />{label}<small>{small}</small></label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <fieldset className="field">
        <legend className="label">Eaves overhang</legend>
        <div className="seg">
          {["0", "1", "2"].map((o) => (
            <label key={o} className={overhang === o ? "on" : ""}><input type="radio" name="hov" checked={overhang === o} onChange={() => setOverhang(o)} />{o} ft</label>
          ))}
        </div>
      </fieldset>
      <div className="calc" aria-live="polite">
        {calc ? (
          <>
            <div className="big">≈ {formatThousands(calc.area)} sq ft ({calc.squares} squares)</div>
            <div className="f">
              footprint {formatThousands(Math.round(calc.footprint))} + eaves {formatThousands(Math.round(calc.eaves))} = {formatThousands(Math.round(calc.footprint + calc.eaves))} sq ft
              <br />× slope factor {calc.factor.toFixed(3)} = {formatThousands(calc.area)} sq ft
            </div>
            {!calc.valid ? <p className="msg err" role="alert"><span className="ic">!</span>That works out to {formatThousands(calc.area)} sq ft. Check the floor area and stories.</p> : null}
          </>
        ) : (
          <div className="f">Enter your home&apos;s size to see the roof area.</div>
        )}
      </div>
    </HelperShell>
  )
}

function FloorAreaHelper({ onUse, onCancel }: { onUse: (area: number, rooms: number) => void; onCancel: () => void }) {
  const [rows, setRows] = useState([{ name: "", l: "", w: "" }])
  const errors = rows.map((r) => (r.l || r.w ? floorRoomError(r.l, r.w) : "Enter length and width in feet, like 12 and 14."))
  const ok = errors.every((e) => e == null)
  const area = ok ? floorAreaFromRooms(rows.map((r) => ({ length: parseSize(r.l) as number, width: parseSize(r.w) as number }))) : 0
  const valid = ok && area >= 20 && area <= 10000
  return (
    <HelperShell title="Add up your rooms" useLabel={valid ? "Use " + formatThousands(area) + " sq ft" : "Use this size"} disabled={!valid} onUse={() => onUse(area, rows.length)} onCancel={onCancel}>
      {rows.map((r, i) => (
        <div className="room-row" key={i}>
          <div>
            <label className="lbl" htmlFor={"fr-name-" + i}>Room (optional)</label>
            <div className="ig small"><input id={"fr-name-" + i} value={r.name} placeholder={"Room " + (i + 1)} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} style={{ fontFamily: "inherit", fontSize: 16 }} /></div>
          </div>
          <div className="dimcell">
            <span className="lbl">Length × width (ft)</span>
            <div className="dims">
              <div className="ig small"><input aria-label={"Room " + (i + 1) + " length in feet"} inputMode="numeric" value={r.l} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, l: e.target.value } : x)))} /></div>
              <span className="x">×</span>
              <div className="ig small"><input aria-label={"Room " + (i + 1) + " width in feet"} inputMode="numeric" value={r.w} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, w: e.target.value } : x)))} /></div>
            </div>
          </div>
          <button type="button" className="del" aria-label={"Remove room " + (i + 1)} disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <div className="acts" style={{ marginTop: 8 }}>
        <button type="button" className="linkbtn sm" onClick={() => setRows([...rows, { name: "", l: "", w: "" }])}>Add a room</button>
        <button type="button" className="linkbtn sm" onClick={() => setRows([...rows, { name: "Closet", l: "2", w: "5" }])}>Add a closet</button>
      </div>
      <div className="calc" aria-live="polite">
        {ok ? <div className="big">{formatThousands(area)} sq ft</div> : <div className="f">{errors.find(Boolean)}</div>}
        {ok ? <div className="f">{rows.map((r) => r.l + " × " + r.w).join(" + ")} = {formatThousands(area)} sq ft</div> : null}
      </div>
    </HelperShell>
  )
}

function PaintRoomsHelper({ rooms, roomTypes, onUse, onCancel }: { rooms: RoomRow[]; roomTypes: { id: RoomTypeKey; label: string }[]; onUse: (rows: RoomRow[]) => void; onCancel: () => void }) {
  const [rows, setRows] = useState<RoomRow[]>(rooms)
  const err = roomListError(rows)
  const mode = paintingMode(rows)
  return (
    <HelperShell title="List your rooms" useLabel={err ? "Use these rooms" : "Use " + rows.length + (rows.length === 1 ? " room" : " rooms")} disabled={Boolean(err)} onUse={() => onUse(rows)} onCancel={onCancel}>
      <p className="hint">Room size is optional. Rooms with a size (100 to 400 sq ft of floor) let you choose walls only or walls, ceilings and trim under More details; rooms without one are priced by type.</p>
      {rows.map((r, i) => (
        <div className="room-row" key={i}>
          <div>
            <label className="lbl" htmlFor={"pr-type-" + i}>Room {i + 1}</label>
            <div className="ig small">
              <select id={"pr-type-" + i} value={r.type} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, type: e.target.value as RoomTypeKey } : x)))}>
                {roomTypes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="dimcell">
            <span className="lbl">Floor size, ft (optional)</span>
            <div className="dims">
              <div className="ig small"><input aria-label={"Room " + (i + 1) + " length in feet"} inputMode="numeric" value={r.length} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, length: e.target.value } : x)))} /></div>
              <span className="x">×</span>
              <div className="ig small"><input aria-label={"Room " + (i + 1) + " width in feet"} inputMode="numeric" value={r.width} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, width: e.target.value } : x)))} /></div>
            </div>
          </div>
          <button type="button" className="del" aria-label={"Remove room " + (i + 1)} disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      {rows.length < 30 ? (
        <button type="button" className="linkbtn sm" onClick={() => setRows([...rows, { type: rows[rows.length - 1]?.type ?? "bedroom", length: "", width: "" }])}>Add a room</button>
      ) : null}
      <div className="calc" aria-live="polite">
        {err ? <div className="f">{err}</div> : <div className="big">{rows.length} {rows.length === 1 ? "room" : "rooms"}</div>}
        {!err ? <div className="f">{mode === "room-size" ? "Priced by room size." : "Priced by room type: " + summarizeTypes(rows) + "."}</div> : null}
      </div>
    </HelperShell>
  )
}

function summarizeTypes(rows: RoomRow[]): string {
  const counts = new Map<string, number>()
  for (const r of rows) counts.set(r.type, (counts.get(r.type) ?? 0) + 1)
  return [...counts.entries()].map(([t, n]) => n + " × " + labelForRoom(t).toLowerCase()).join(", ")
}

/** The visualizer link carries only the estimate inputs (never photos or a token). */
function vizHref(path: string, ui: UiState, catalog: JobCatalog, extra = ""): string {
  const q = [shareParams(ui, catalog).toString(), extra].filter(Boolean).join("&")
  return path + (q ? "?" + q : "")
}
