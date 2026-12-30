/**
 * Result panel for the estimator (DESIGN section 8 and 15.1). Presentational: no hooks, so it renders on the
 * server for no-JS visitors and in tests. Every figure comes from the engine result or the catalog.
 */
import type { ReactNode } from "react"
import type { JobCatalog } from "@/lib/estimator/jobs"
import type { EstimateResult } from "@/lib/estimator/types"
import {
  assumedRows,
  basisNotes,
  installedOnly,
  levelBadge,
  moneyRange,
  perUnitNote,
  possibleExtras,
  readDate,
  referenceRange,
  subLine,
  unitHint,
  unitTiles,
  zipChangesPrice,
  ZIP_NO_CHANGE,
  type UiState,
} from "@/lib/estimator/ui"
import { JOB_COPY } from "./copy"

export const PLAIN_QUOTE_HREF = "/quote-checker"
export const PLAIN_FINANCE_HREF = "/tools/financing-calculator"

/** Quote and financing before a result: plain links, no visitor inputs. */
export function PlainJobLinks() {
  return (
    <div className="job-links" data-testid="job-links">
      <p className="hint">
        <a href={PLAIN_FINANCE_HREF}>home improvement loan calculator</a>
      </p>
      <p className="hint">
        <a href={PLAIN_QUOTE_HREF}>Check a contractor&apos;s quote</a>
      </p>
    </div>
  )
}

export function EmptyResult({ state, catalog, message }: { state: UiState; catalog: JobCatalog; message?: string }) {
  const copy = JOB_COPY[state.job]
  const ref = referenceRange(catalog, state.option)
  return (
    <section className="card empty" id="result" aria-labelledby="empty-title" data-testid="empty-result">
      <div className="ill" aria-hidden="true">{copy.emptyTile}</div>
      <h2 id="empty-title">{copy.emptyHeading}</h2>
      {message ? (
        <p className="msg err" role="alert" style={{ marginTop: 12 }}>
          <span className="ic">!</span>
          {message}
        </p>
      ) : null}
      <ol>
        {copy.emptySteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {ref ? (
        <p className="ref" data-testid="reference-range">
          For reference: <b>{ref.label.replace(/^./, (c) => c.toLowerCase())}</b> run{ref.label.endsWith("s") ? "" : "s"}{" "}
          <b className="mono">{unitHint(ref.low, ref.high)}</b> per {ref.unitLabel} installed, national range ({ref.publisher}, read {readDate(ref.retrieved)}).
        </p>
      ) : null}
      <PlainJobLinks />
    </section>
  )
}

export function ResultSkeleton({ zip }: { zip?: string }) {
  return (
    <section className="card result" id="result" aria-busy="true" aria-labelledby="rtitle">
      <div className="r-top">
        <h2 className="eyebrow" id="rtitle">Estimated installed cost</h2>
        <span className="updating">
          <span className="spin" aria-hidden="true" />
          Updating…
        </span>
      </div>
      <div className="sk" style={{ height: 56, marginTop: 14, width: "80%" }} />
      <div className="sk" style={{ height: 18, marginTop: 12, width: "60%" }} />
      <div className="units">
        <div className="sk" style={{ height: 68 }} />
        <div className="sk" style={{ height: 68 }} />
      </div>
      <div className="badges">
        <div className="sk" style={{ height: 32, width: 128, borderRadius: 999 }} />
        <div className="sk" style={{ height: 32, width: 156, borderRadius: 999 }} />
      </div>
      <p className="basis">{zip ? "Loading local labor data for ZIP " + zip + ". Your inputs are kept." : "Working out your estimate. Your inputs are kept."}</p>

      <div className="split">
        <h3 className="eyebrow">What makes up the range</h3>
        <div className="sk" style={{ height: 10, marginTop: 10, borderRadius: 999 }} />
        <div className="legend">
          <div>
            <div className="sk" style={{ height: 14, width: "46%" }} />
            <div className="sk" style={{ height: 16, marginTop: 6, width: "72%" }} />
          </div>
          <div>
            <div className="sk" style={{ height: 14, width: "58%" }} />
            <div className="sk" style={{ height: 16, marginTop: 6, width: "72%" }} />
          </div>
        </div>
      </div>

      <div className="sect cols2">
        <div>
          <h3>Included</h3>
          <div className="sk" style={{ height: 14, marginTop: 12, width: "92%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "80%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "86%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "70%" }} />
        </div>
        <div>
          <h3>Not included</h3>
          <div className="sk" style={{ height: 14, marginTop: 12, width: "88%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "76%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "84%" }} />
          <div className="sk" style={{ height: 14, marginTop: 8, width: "64%" }} />
        </div>
      </div>

      <div className="sect">
        <h3>We assumed</h3>
        <div className="sk" style={{ height: 20, marginTop: 16, width: "100%" }} />
        <div className="sk" style={{ height: 20, marginTop: 16, width: "100%" }} />
        <div className="sk" style={{ height: 20, marginTop: 16, width: "88%" }} />
      </div>

      <div className="how sect">
        <div className="sk" style={{ height: 20, width: "42%" }} />
      </div>

      <p className="hint">
        <span className="sk" style={{ display: "inline-block", height: 52, width: 240, maxWidth: "100%", borderRadius: 12 }} />
      </p>

      <div className="acts">
        <div className="sk" style={{ height: 52, width: 208, maxWidth: "100%", borderRadius: 12 }} />
        <div className="sk" style={{ height: 52, width: 120, maxWidth: "100%", borderRadius: 12 }} />
      </div>
      <div className="sk" style={{ height: 14, marginTop: 16, width: "96%" }} />
      <div className="sk" style={{ height: 14, marginTop: 8, width: "72%" }} />
    </section>
  )
}

export interface ResultActions {
  materialsHref: string | null
  materialsFallback?: ReactNode
  quoteHref: string
  copyLabel: string
  onCopy?: () => void
  /** Visualizer entry (rendered only when the feature flag is on). */
  visualizer?: ReactNode
  /** Financing block shown under Possible extras once a result exists. */
  finance?: ReactNode
}

export function ResultCard({
  state,
  result,
  catalog,
  updating = false,
  dim = false,
  dimMessage,
  onChange,
  onAddZip,
  actions,
  copied,
}: {
  state: UiState
  result: EstimateResult
  catalog: JobCatalog
  updating?: boolean
  dim?: boolean
  dimMessage?: string
  onChange?: (fieldId: string) => void
  onAddZip?: () => void
  actions: ResultActions
  copied?: boolean
}) {
  const copy = JOB_COPY[state.job]
  const badge = levelBadge(result)
  const tiles = unitTiles(state, result)
  const sub = subLine(state, result)
  const extras = possibleExtras(state, result, catalog)
  const assumed = assumedRows(state, result, catalog)
  const split = result.split
  const parts = splitParts(split)
  const zipMatters = zipChangesPrice(result)
  const noSplit = installedOnly(result)
  const unitNote = perUnitNote(state, result, catalog)
  const included = result.lineItems.map((item) => item.label)

  return (
    <section className={"card result" + (dim ? " dim" : "")} id="result" aria-labelledby="rtitle" data-testid="result-card">
      <div className="r-top">
        <h2 className="eyebrow" id="rtitle">Estimated installed cost</h2>
        {updating ? (
          <span className="updating">
            <span className="spin" aria-hidden="true" />
            Updating…
          </span>
        ) : null}
      </div>
      {dim && dimMessage ? <p className="msg warn" style={{ marginTop: 10 }}><span className="ic">!</span>{dimMessage}</p> : null}
      <p className="range" data-testid="range">
        <span className="hl">{moneyRange(result.low, result.high)}</span>
      </p>
      <p className="range-sub">
        {sub.lead}
        <b>{sub.bold}</b>
        {sub.tail}
      </p>
      <div className="units" style={tiles.length === 1 ? { gridTemplateColumns: "minmax(0,1fr)" } : undefined}>
        {tiles.map((tile) => (
          <div className="unit" key={tile.label}>
            <div className="k">{tile.label}</div>
            <div className="v">{tile.value}</div>
          </div>
        ))}
      </div>
      <div className="badges">
        <span className={"badge " + badge.level} data-testid="level-badge">
          <span className="bd" />
          {badge.text}
        </span>
        <span className="badge ai">AI-assisted estimate</span>
      </div>
      {zipMatters ? (
        <p className="basis" data-testid="basis-line">{result.labels.basisLine}</p>
      ) : (
        <p className="basis" data-testid="basis-line">
          AI-assisted national average planning estimate. {ZIP_NO_CHANGE}
        </p>
      )}
      {basisNotes(result).map((note) => (
        <p className="basis" key={note} data-testid="basis-note">{note}</p>
      ))}
      {result.basis.reason === "no-location" && zipMatters ? (
        <div className="nudge">
          <span>Add your ZIP code to use local labor rates.</span>
          {onAddZip ? (
            <button type="button" className="linkbtn sm" onClick={onAddZip}>
              Add ZIP
            </button>
          ) : (
            <a className="linkbtn sm" href="#zip">Add ZIP</a>
          )}
        </div>
      ) : null}

      <div className="split">
        <h3 className="eyebrow">What makes up the range</h3>
        {noSplit ? (
          <p className="hint" data-testid="installed-only">Source publishes an installed price only.</p>
        ) : null}
        {!noSplit && parts.length > 1 ? (
          <div className="bar" aria-hidden="true">
            {parts.map((part) => (
              <span key={part.key} style={{ width: part.pct + "%", background: part.color }} />
            ))}
          </div>
        ) : null}
        {!noSplit ? (
          <div className="legend" style={parts.length === 1 ? { gridTemplateColumns: "1fr" } : undefined}>
            {parts.map((part) => (
              <div key={part.key}>
                <div className="k">{parts.length > 1 ? <span className="sw" style={{ background: part.color }} /> : null}{part.label}</div>
                <div className="v">{moneyRange(part.low, part.high)}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="sect cols2">
        <div>
          <h3>Included</h3>
          <ul className="ticks" data-testid="included">
            {included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Not included</h3>
          <ul className="ticks no">
            {copy.notIncluded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {extras.length > 0 ? (
        <div className="sect">
          <h3>Possible extras (not in the range)</h3>
          <ul className="ticks maybe" data-testid="possible-extras">
            {extras.map((line) => (
              <li key={line.text}>{line.text}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {actions.finance ? <div className="sect" data-testid="financing-slot">{actions.finance}</div> : null}

      {assumed.length > 0 ? (
        <div className="sect">
          <h3>We assumed</h3>
          <ul className="assume" data-testid="assumed">
            {assumed.map((row) => (
              <li key={row.key}>
                <span>{row.text}</span>
                <span className="lead" aria-hidden="true" />
                {onChange ? (
                  <button type="button" className="linkbtn" aria-label={"Change: " + row.text} onClick={() => onChange(row.fieldId)}>
                    Change
                  </button>
                ) : (
                  <a className="linkbtn" href={"#" + row.fieldId} aria-label={"Change: " + row.text}>Change</a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <details className="how sect">
        <summary>
          How we got this <span className="chev" aria-hidden="true">▾</span>
        </summary>
        <ul>
          {unitNote ? <li data-testid="per-unit-note">{unitNote}</li> : null}
          {result.sources.map((source) => (
            <li key={source.id}>
              <a href={source.url} rel="noopener" target="_blank">{source.publisher}: {source.title}</a> (read {readDate(source.retrieved)})
              {source.quotes.map((quote) => (
                <blockquote key={quote}>{quote}</blockquote>
              ))}
            </li>
          ))}
          {result.basis.trades.map((trade) => (
            <li key={trade.trade}>
              BLS OEWS {result.basis.wageReference} median hourly wage for {trade.title.toLowerCase()} (SOC {trade.soc}):{" "}
              {trade.level === "national" || trade.areaWage == null || trade.nationalWage == null
                ? (trade.nationalWage != null ? "national $" + trade.nationalWage.toFixed(2) : "national") + ", so labor is not adjusted" + (trade.fallbackReason ? " (" + trade.fallbackReason + ")" : "")
                : (trade.areaName ?? "this area") + " $" + trade.areaWage.toFixed(2) + " vs national $" + trade.nationalWage.toFixed(2) + " → labor × " + trade.factor.toFixed(3)}
              .
            </li>
          ))}
          {result.assumptions.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li>{result.labels.priceDate}</li>
        </ul>
      </details>
      <p className="hint" data-testid="quote-slot">
        <a className="btn sec" href={actions.quoteHref} aria-label="Check a contractor's quote">Check quote</a>
      </p>

      <div className="acts">
        {actions.materialsHref ? (
          <a className="btn pri" href={actions.materialsHref}>Materials list</a>
        ) : (
          actions.materialsFallback ?? null
        )}
        {actions.onCopy ? (
          <button type="button" className="btn sec" onClick={actions.onCopy} aria-live="polite">
            {copied ? "Link copied" : actions.copyLabel}
          </button>
        ) : null}
      </div>
      {actions.visualizer ?? null}
      <p className="fine">
        {result.labels.disclaimer} {result.labels.priceDate} {copy.fine}
      </p>
    </section>
  )
}

/** Range parts that are not zero. The source publishes some options only as an installed figure with no split. */
export function splitParts(split: EstimateResult["split"]) {
  const raw = [
    { key: "m", label: "Materials", color: "var(--tape)", ...split.materials },
    { key: "l", label: "Labor and install", color: "var(--brick)", ...split.labor },
    { key: "i", label: "Installed (materials and labor, no published split)", color: "var(--sage)", ...split.installedNoSplit },
  ].filter((part) => part.high > 0)
  const total = raw.reduce((sum, part) => sum + (part.low + part.high) / 2, 0)
  return raw.map((part) => ({ ...part, pct: total > 0 ? Math.round((((part.low + part.high) / 2) / total) * 100) : 0 }))
}
