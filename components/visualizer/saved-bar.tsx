"use client"

/**
 * "Your previews" bar (DESIGN 11.9, viz-3): on the job's estimator page and the home page, above the breadcrumb.
 * Not dismissible; it disappears at expiry or on Delete now. Never rendered when the flag is off.
 */
import { useEffect, useState } from "react"
import "@/components/estimator/estimator.css"
import { urlHasInputs } from "@/lib/estimator/ui"
import { expiryPhrase } from "@/lib/visualizer/client"
import { fetchVizSession, forgetVizSession, type ClientVizSession } from "@/lib/visualizer/client-session"
import { sanitizeInputs } from "@/lib/visualizer/inputs"

export interface SavedLine {
  job: string
  noun: string
  href: string
  thumbs: string[]
  hasRenders: boolean
  restored?: string | null
}

export function SavedBar({ lines, expiresAt }: { lines: SavedLine[]; expiresAt: string }) {
  const [gone, setGone] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [live, setLive] = useState("")
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const first = setTimeout(() => setNow(new Date()), 0)
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [])
  const exp = new Date(expiresAt)
  if (now && now >= exp) return null
  if (gone) return <p className="sr-only" aria-live="polite">{live}</p>
  const until = now ? expiryPhrase(exp, now).replace(/^at /, "") : "24 hours after upload"
  const single = lines.length === 1 ? lines[0] : null

  async function del() {
    await fetch("/api/visualizer/session", { method: "DELETE" }).catch(() => null)
    forgetVizSession()
    setLive("Deleted.")
    setGone(true)
  }

  const deleteControls = confirm ? (
    <span role="group" aria-label="Confirm delete">
      <span className="sb-sub" style={{ marginRight: 8 }}>Delete your photos and previews now? This can&apos;t be undone.</span>
      <button type="button" className="linkbtn sm" onClick={del}>Delete</button>{" "}
      <button type="button" className="linkbtn sm" onClick={() => setConfirm(false)}>Keep</button>
    </span>
  ) : (
    <button type="button" className="linkbtn sm" onClick={() => setConfirm(true)}>Delete now</button>
  )

  return (
    <div className="wrap">
      <div className="g12">
        <div className="s12 savedbar" role="region" aria-labelledby="sb-t" data-testid="saved-bar">
          {single && single.thumbs.length ? (
            <div className="sb-thumbs" aria-hidden="true">
              {single.thumbs.slice(0, 2).map((id) => (
                <div className="thumb" key={id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={"/api/visualizer/image/" + id} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
          ) : null}
          <div className="sb-text">
            {single ? (
              <>
                <p id="sb-t" className="sb-title">
                  Your {single.noun} {single.hasRenders ? "previews" : "photos"} are saved until {until}.
                </p>
                <p className="sb-sub">
                  {single.restored ? "We also brought back your estimate: " + single.restored + ". " : ""}Private, on this browser only.
                </p>
              </>
            ) : (
              <>
                <p id="sb-t" className="sb-title">Your saved previews</p>
                {lines.slice(0, 3).map((line) => (
                  <p key={line.job} className="sb-sub">
                    Your {line.noun} {line.hasRenders ? "previews" : "photos"} are saved until {until}. <a href={line.href}>{line.hasRenders ? "View" : "Continue"}</a>
                  </p>
                ))}
              </>
            )}
          </div>
          <div className="sb-acts">
            {single ? <a className="btn pri sm" href={single.href}>{single.hasRenders ? "View previews" : "Continue"}</a> : null}
            {deleteControls}
          </div>
        </div>
      </div>
    </div>
  )
}

function linesFrom(session: ClientVizSession, only?: string): SavedLine[] {
  const NOUN: Record<string, [string, string]> = { roofing: ["roof", "/roofing-cost/visualize"], painting: ["room", "/interior-painting-cost/visualize"], flooring: ["floor", "/flooring-cost/visualize"] }
  const byJob = new Map<string, SavedLine>()
  for (const p of session.photos) {
    const meta = NOUN[p.job]
    if (!meta || (only && p.job !== only)) continue
    const line = byJob.get(p.job) ?? { job: p.job, noun: meta[0], href: meta[1], thumbs: [], hasRenders: false }
    line.thumbs.push(...p.renders.map((r) => r.id))
    line.hasRenders ||= p.renders.length > 0
    byJob.set(p.job, line)
  }
  return [...byJob.values()]
}

/** Home page variant: the page is static, so the bar asks the session endpoint after load (flag on only). */
export function HomeSavedBar() {
  const [data, setData] = useState<{ lines: SavedLine[]; expiresAt: string } | null>(null)
  useEffect(() => {
    let stop = false
    void fetchVizSession().then((session) => {
      if (stop || !session) return
      const lines = linesFrom(session)
      if (lines.length) setData({ lines, expiresAt: session.expiresAt })
    })
    return () => {
      stop = true
    }
  }, [])
  if (!data) return null
  return (
    <div className="est">
      <SavedBar lines={data.lines} expiresAt={data.expiresAt} />
    </div>
  )
}

/**
 * Estimator page variant (static page): shows this job's saved photos or previews, and, when the URL carries no
 * inputs, says which of the visitor's own saved inputs the estimator brought back.
 */
export function JobSavedBar({ job, noun, href, unit, optionLabels }: { job: string; noun: string; href: string; unit: string; optionLabels: Record<string, string> }) {
  const [data, setData] = useState<{ lines: SavedLine[]; expiresAt: string } | null>(null)
  useEffect(() => {
    let stop = false
    void fetchVizSession().then((session) => {
      if (stop || !session) return
      const lines = linesFrom(session, job)
      if (!lines.length) return
      const params = Object.fromEntries(new URLSearchParams(window.location.search).entries())
      const saved = sanitizeInputs(session.inputs?.[job])
      let restored: string | null = null
      if (saved && saved.size && !urlHasInputs(params)) {
        const size = Number(saved.size).toLocaleString("en-US")
        const opt = optionLabels[saved.mat ?? saved.type ?? ""] ?? ""
        restored = [size + " " + (unit === "rooms" && saved.size === "1" ? "room" : unit), opt, saved.zip ? "ZIP " + saved.zip : ""].filter(Boolean).join(", ")
      }
      setData({ lines: [{ ...lines[0], noun, href, restored }], expiresAt: session.expiresAt })
    })
    return () => {
      stop = true
    }
  }, [job, noun, href, unit, optionLabels])
  if (!data) return null
  return <SavedBar lines={data.lines} expiresAt={data.expiresAt} />
}
