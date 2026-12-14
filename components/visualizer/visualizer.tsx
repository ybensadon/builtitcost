"use client"

/**
 * "See it on your home" client (DESIGN 11.2-11.6, 11.9, 11.11): upload, option picker, progressive renders,
 * before/after compare, share from the device, Delete now, expired card. Images load only from
 * /api/visualizer/image/<id>, which answers only to this browser's HttpOnly session cookie.
 */
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import "@/components/estimator/estimator.css"
import { track } from "@/lib/estimator/analytics"
import type { JobId } from "@/lib/estimator/ui"
import { deletedLine, mailtoHref, photoQuality, qualityMessage, qualityTag, shareText } from "@/lib/visualizer/client"
import { planVariants, type VizJobOptions } from "@/lib/visualizer/options"
import type { PhotoView, RenderView, SessionView } from "@/lib/visualizer/service"
import { makeZip } from "@/lib/visualizer/zip"

export interface VizEstimate {
  range: string
  sub: string
  badgeLevel: "metro" | "state" | "national"
  badgeText: string
  option: string
  summary: string
  url: string
  zipIncluded: boolean
}

const MAX_BYTES = 15 * 1024 * 1024
const TYPES = ["image/jpeg", "image/png", "image/heic", "image/heif", "image/webp"]
const FILE_MSG = "This file can't be used. Use a JPG, PNG, HEIC or WebP under 15 MB."
const TOO_MANY = "You can add up to 4 photos. Remove one to add another."
const UPLOAD_FAIL = "Upload didn't finish. Check your connection and try again."
const imgSrc = (id: string, download = false) => "/api/visualizer/image/" + id + (download ? "?download=1" : "")

interface Pending {
  key: string
  photoId: string
  materialId: string
  colorId: string
  label: string
  state: "queued" | "rendering" | "failed"
  error?: string
}

async function downscale(file: File): Promise<{ blob: Blob; shortSide: number; luma: Uint8Array; w: number; h: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const small = document.createElement("canvas")
  const s = 128 / Math.max(bitmap.width, bitmap.height)
  small.width = Math.max(8, Math.round(bitmap.width * s))
  small.height = Math.max(8, Math.round(bitmap.height * s))
  const sctx = small.getContext("2d")!
  sctx.drawImage(bitmap, 0, 0, small.width, small.height)
  const data = sctx.getImageData(0, 0, small.width, small.height).data
  const luma = new Uint8Array(small.width * small.height)
  for (let i = 0; i < luma.length; i++) luma[i] = Math.round(0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2])
  const shortSide = Math.min(bitmap.width, bitmap.height)
  bitmap.close()
  // Canvas re-encode drops EXIF and GPS before the photo leaves the device; the server re-encodes again.
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.9))
  return { blob, shortSide, luma, w: small.width, h: small.height }
}

export function Visualizer({
  job,
  options,
  initialView,
  initialStatus,
  openShare,
  estimate,
  estimateHref,
  priceHrefBase,
  estimatorOptions,
}: {
  job: JobId
  options: VizJobOptions
  initialView: SessionView | null
  initialStatus: "ok" | "expired" | "other-browser"
  openShare: boolean
  estimate: VizEstimate | null
  estimateHref: string
  estimatorTitle: string
  priceHrefBase: string
  estimatorOptions: { id: string; label: string }[]
}) {
  const hasRenders = (v: SessionView | null) => Boolean(v?.photos.some((p) => p.renders.length > 0))
  const [view, setView] = useState<SessionView | null>(initialView)
  const [status, setStatus] = useState<"ok" | "expired" | "other-browser" | "deleted">(initialStatus)
  const [stage, setStage] = useState<"pick" | "gallery" | "share">(hasRenders(initialView) ? (openShare ? "share" : "gallery") : "pick")
  const [selPhoto, setSelPhoto] = useState<string | null>(initialView?.photos[0]?.id ?? null)
  const [selRender, setSelRender] = useState<string | null>(initialView?.photos[0]?.renders[0]?.id ?? null)
  const [quality, setQuality] = useState<Record<string, { tag: string | null; msg: string | null }>>({})
  const [msg, setMsg] = useState<{ kind: "warn" | "err"; text: string } | null>(null)
  const [busyUpload, setBusyUpload] = useState(false)
  const [materials, setMaterials] = useState<string[]>([options.materials[0].id])
  const [colors, setColors] = useState<string[]>([options.colors[0].id, options.colors[2].id])
  const [pending, setPending] = useState<Pending[]>([])
  const [statusLine, setStatusLine] = useState("")
  const [slow, setSlow] = useState(false)
  const [pos, setPos] = useState(50)
  const [toast, setToast] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [live, setLive] = useState("")
  const [now, setNow] = useState<Date | null>(null)
  const [picks, setPicks] = useState<string[]>(() => (openShare && initialView?.photos[0]?.renders[0] ? [initialView.photos[0].renders[0].id] : []))
  const [files, setFiles] = useState<File[] | null>(null)
  const [nativeOk, setNativeOk] = useState(false)
  const [shareFailed, setShareFailed] = useState(false)
  const [copyBox, setCopyBox] = useState(false)
  const cancelRef = useRef(false)
  const compareRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  useEffect(() => {
    const first = setTimeout(() => setNow(new Date()), 0)
    const t = setInterval(() => setNow(new Date()), 60_000)
    // Clears a stale cookie on the server when the session is gone.
    if (initialStatus === "expired") void fetch("/api/visualizer/session", { cache: "no-store" })
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [initialStatus])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const expiresAt = view ? new Date(view.expiresAt) : null
  const deleted = expiresAt && now ? deletedLine(expiresAt, now) : "24 hours after upload"
  const deletedAt = deleted.replace(/^Deleted /, "")
  const photo: PhotoView | null = view?.photos.find((p) => p.id === selPhoto) ?? view?.photos[0] ?? null
  const renders = photo?.renders ?? []
  const render: RenderView | null = renders.find((r) => r.id === selRender) ?? renders[0] ?? null
  const variants = planVariants(materials, colors)
  const previewsLeft = view?.previewsLeft ?? 12
  const uploadsLeft = view ? view.uploadsLeft : 4
  const allRenders = useMemo(() => (view?.photos ?? []).flatMap((p) => p.renders.map((r, i) => ({ ...r, photoIndex: view!.photos.indexOf(p), i }))), [view])
  const noun = options.noun

  async function checkGone() {
    const res = await fetch("/api/visualizer/session?job=" + job, { cache: "no-store" }).catch(() => null)
    const data = res ? await res.json().catch(() => null) : null
    if (!data || data.status !== "live") {
      setView(null)
      setStatus("expired")
    }
  }

  function saveInputs() {
    const params = Object.fromEntries(new URL(estimateHref, "https://x.invalid").searchParams.entries())
    if (Object.keys(params).length === 0) return
    void fetch("/api/visualizer/inputs", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job, inputs: params }) }).catch(() => undefined)
  }

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return
    setMsg(null)
    let left = uploadsLeft
    setBusyUpload(true)
    for (const file of Array.from(list)) {
      if (left <= 0) {
        setMsg({ kind: "err", text: TOO_MANY })
        break
      }
      if ((file.type && !TYPES.includes(file.type)) || file.size > MAX_BYTES) {
        setMsg({ kind: "err", text: FILE_MSG })
        continue
      }
      let prepared
      try {
        prepared = await downscale(file)
      } catch {
        setMsg({ kind: "err", text: FILE_MSG })
        continue
      }
      const form = new FormData()
      form.append("job", job)
      form.append("file", prepared.blob, "photo.jpg")
      const res = await fetch("/api/visualizer/upload", { method: "POST", body: form }).catch(() => null)
      const data = res ? await res.json().catch(() => null) : null
      if (!res || !res.ok || !data?.photo) {
        setMsg({ kind: "err", text: data?.error ?? UPLOAD_FAIL })
        continue
      }
      left -= 1
      const p: PhotoView = data.photo
      setView((v) => ({
        expiresAt: data.expiresAt,
        previewsLeft: data.previewsLeft,
        uploadsLeft: data.uploadsLeft,
        inputs: v?.inputs ?? null,
        photos: [...(v?.photos ?? []), p],
      }))
      const q = photoQuality(prepared.luma, prepared.w, prepared.h, prepared.shortSide)
      const index = (view?.photos.length ?? 0) + (uploadsLeft - left)
      const qm = qualityMessage(index, q)
      setQuality((m) => ({ ...m, [p.id]: { tag: qualityTag(q), msg: qm } }))
      if (qm) setMsg({ kind: "warn", text: qm })
      setSelPhoto(p.id)
      saveInputs()
    }
    setBusyUpload(false)
  }

  async function removePhoto(id: string) {
    const res = await fetch("/api/visualizer/image/" + id, { method: "DELETE" }).catch(() => null)
    if (res && res.status === 410) return checkGone()
    setView((v) => (v ? { ...v, uploadsLeft: v.uploadsLeft + 1, photos: v.photos.filter((p) => p.id !== id) } : v))
    if (selPhoto === id) setSelPhoto(null)
  }

  async function runRenders(list: { photoId: string; materialId: string; colorId: string }[]) {
    if (list.length === 0) return
    if (list.length > previewsLeft) {
      setMsg({ kind: "err", text: previewsLeft === 0 ? "You've used this session's 12 previews. You can download the ones you have, and come back tomorrow for more." : "You have " + previewsLeft + " previews left in this session. Pick fewer options." })
      return
    }
    setMsg(null)
    cancelRef.current = false
    const items: Pending[] = list.map((v, i) => ({
      key: Date.now() + "-" + i,
      ...v,
      label: (options.colors.find((c) => c.id === v.colorId)?.label ?? "") + " " + (options.materials.find((m) => m.id === v.materialId)?.noun ?? ""),
      state: "queued",
    }))
    setPending(items)
    setStage("gallery")
    setSlow(false)
    const slowTimer = setTimeout(() => setSlow(true), 20_000)
    let done = 0
    let next = 0
    const total = items.length
    setStatusLine("Creating preview 1 of " + total + "…")
    const worker = async () => {
      while (next < items.length && !cancelRef.current) {
        const item = items[next++]
        setPending((ps) => ps.map((p) => (p.key === item.key ? { ...p, state: "rendering" } : p)))
        const res = await fetch("/api/visualizer/render", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job, photoId: item.photoId, materialId: item.materialId, colorId: item.colorId }),
        }).catch(() => null)
        const data = res ? await res.json().catch(() => null) : null
        done += 1
        setStatusLine(done < total ? "Creating preview " + (done + 1) + " of " + total + "…" : "")
        if (res && res.ok && data?.render) {
          const r: RenderView = data.render
          setView((v) => (v ? { ...v, previewsLeft: data.previewsLeft, photos: v.photos.map((p) => (p.id === r.photoId ? { ...p, renders: [...p.renders, r] } : p)) } : v))
          setSelRender((cur) => cur ?? r.id)
          setPending((ps) => ps.filter((p) => p.key !== item.key))
        } else {
          if (res?.status === 410) return checkGone()
          if (typeof data?.previewsLeft === "number") setView((v) => (v ? { ...v, previewsLeft: data.previewsLeft } : v))
          setPending((ps) => ps.map((p) => (p.key === item.key ? { ...p, state: "failed", error: data?.error ?? "This preview didn't work." } : p)))
          if (data?.code === "cap" || data?.code === "busy" || data?.code === "bad_photo" || data?.code === "unsafe") setMsg({ kind: "err", text: data.error })
        }
      }
    }
    await Promise.all([worker(), worker()])
    clearTimeout(slowTimer)
    setSlow(false)
    setStatusLine("")
    if (cancelRef.current) setPending((ps) => ps.filter((p) => p.state !== "queued"))
  }

  function create() {
    if (!photo) return
    void runRenders(variants.map((v) => ({ photoId: photo.id, ...v })))
  }

  async function deleteNow() {
    await fetch("/api/visualizer/session", { method: "DELETE" }).catch(() => null)
    setView(null)
    setConfirmDelete(false)
    setPending([])
    setStage("pick")
    setSelPhoto(null)
    setSelRender(null)
    setStatus("deleted")
    setLive("Deleted.")
  }

  // ---------------------------------------------------------------- compare slider
  function moveTo(clientX: number) {
    const box = compareRef.current?.getBoundingClientRect()
    if (!box) return
    setPos(Math.max(0, Math.min(100, Math.round(((clientX - box.left) / box.width) * 100))))
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    moveTo(e.clientX)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(e.clientX)
  }
  const onKnobKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key]
    if (step) setPos((p) => Math.max(0, Math.min(100, p + step)))
    else if (e.key === "Home") setPos(0)
    else if (e.key === "End") setPos(100)
    else return
    e.preventDefault()
  }
  const onVariantKey = (e: KeyboardEvent<HTMLDivElement>, index: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!d || renders.length === 0) return
    e.preventDefault()
    const next = renders[(index + d + renders.length) % renders.length]
    setSelRender(next.id)
    document.getElementById("var-" + next.id)?.focus()
  }

  // ---------------------------------------------------------------- share
  async function openSharePanel(source: "gallery" | "results") {
    track("share_clicked", { job, source, count_available: allRenders.length })
    setPicks(render ? [render.id] : allRenders.slice(0, 1).map((r) => r.id))
    setShareFailed(false)
    setCopyBox(false)
    setFiles(null)
    setStage("share")
  }

  useEffect(() => {
    if (stage !== "share" || picks.length === 0) return
    let stop = false
    ;(async () => {
      const out: File[] = []
      for (const id of picks) {
        const r = allRenders.find((x) => x.id === id)
        const res = await fetch(imgSrc(id, true), { cache: "no-store" }).catch(() => null)
        if (!res || !res.ok) {
          if (res?.status === 410) void checkGone()
          return
        }
        const name = "ai-preview-" + (r?.label ?? "preview").toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + (out.length + 1) + ".jpg"
        out.push(new File([await res.blob()], name, { type: "image/jpeg" }))
      }
      if (stop) return
      setFiles(out)
      setNativeOk(typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: out }))
    })()
    return () => {
      stop = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, picks.join(",")])

  const text = estimate ? shareText(estimate.summary, estimate.url) : ""

  async function nativeShare() {
    if (!files) return
    try {
      await navigator.share({ files, text, title: options.noun.replace(/^./, (c) => c.toUpperCase()) + " previews" })
      track("share_completed", { job, count_shared: files.length, method: "native" })
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return
      setShareFailed(true)
      setNativeOk(false)
    }
  }

  function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }

  async function downloadZip() {
    if (!files) return
    const entries = await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.arrayBuffer()) })))
    download(new Blob([makeZip(entries) as BlobPart], { type: "application/zip" }), "buildItCost-ai-previews.zip".toLowerCase())
    track("share_fallback_used", { job, action: "download_zip", count: files.length })
  }

  function downloadEach() {
    if (!files) return
    files.forEach((f, i) => setTimeout(() => download(f, f.name), i * 400))
    track("share_fallback_used", { job, action: "download_each", count: files.length })
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(text)
      setToast("✓ Estimate summary and link copied")
    } catch {
      setCopyBox(true)
    }
    track("share_fallback_used", { job, action: "copy_summary", count: picks.length })
  }

  // ---------------------------------------------------------------- views
  const sideCard = (
    <div className="s4 sticky">
      <section className="card viz" aria-labelledby="vs">
        <h2 id="vs" style={{ fontSize: 20 }}>Your estimate</h2>
        {estimate ? (
          <>
            <p className="range" style={{ fontSize: 34 }}><span className="hl">{estimate.range}</span></p>
            <p className="range-sub">{estimate.sub}</p>
            <div className="badges">
              <span className={"badge " + estimate.badgeLevel}><span className="bd" />{estimate.badgeText}</span>
              <span className="badge ai">AI-assisted estimate</span>
            </div>
            <p className="fine">
              Previews don&apos;t change the estimate.{" "}
              {(() => {
                const m = options.materials.find((x) => x.id === render?.materialId)
                const target = m?.estimatorOption && m.estimatorOption !== estimate.option ? estimatorOptions.find((o) => o.id === m.estimatorOption) : null
                if (!target) return null
                const u = new URL(estimateHref, "https://x.invalid")
                u.searchParams.set("mat", target.id)
                return <>Picked {m!.noun}? <Link href={priceHrefBase + "?" + u.searchParams.toString()}>Price {target.label.toLowerCase()} →</Link></>
              })()}
            </p>
            <p style={{ marginTop: 10 }}><Link className="linkbtn" href={estimateHref}>Back to the estimate</Link></p>
          </>
        ) : (
          <>
            <p className="sub">Previews don&apos;t change prices. Get an installed-cost range for your {noun} on the estimator.</p>
            <Link className="btn sec block" style={{ marginTop: 16 }} href={estimateHref}>Open the estimator →</Link>
          </>
        )}
        {view && view.photos.length > 1 && stage !== "pick" ? (
          <div className="sect">
            <h3>Other photos</h3>
            <div className="thumbs" style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}>
              {view.photos.map((p, i) => (
                <button
                  type="button"
                  key={p.id}
                  className={"thumb" + (p.id === photo?.id ? " sel" : "")}
                  aria-label={"Photo " + (i + 1)}
                  aria-pressed={p.id === photo?.id}
                  onClick={() => {
                    setSelPhoto(p.id)
                    setSelRender(p.renders[0]?.id ?? null)
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc(p.id)} alt="" onError={checkGone} />
                  {pending.some((x) => x.photoId === p.id && x.state !== "failed") ? <span className="tag">Rendering…</span> : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {view ? (
          <div className="privacy expiry">
            <span aria-hidden="true">🔒</span>
            <span>
              <b>Private.</b> {deleted.replace(/^Deleted/, "Deleted")} (24 hours after upload).{" "}
              {confirmDelete ? (
                <span role="group" aria-label="Confirm delete">
                  Delete your photos and previews now? This can&apos;t be undone.{" "}
                  <button type="button" className="linkbtn" onClick={deleteNow}>Delete</button>{" "}
                  <button type="button" className="linkbtn" onClick={() => setConfirmDelete(false)}>Keep</button>
                </span>
              ) : (
                <button type="button" className="linkbtn plink" onClick={() => setConfirmDelete(true)}>Delete now</button>
              )}
              <br />
              <span className="small">Download any preview you want to keep. Saved on this browser only; there&apos;s no link to your photos or previews. Share sends copies from your device.</span>
            </span>
          </div>
        ) : null}
      </section>
    </div>
  )

  if (status !== "ok") {
    return (
      <div className="wrap">
        <div className="g12">
          <div className="s8">
            <section className="card viz expired" aria-labelledby="ex-t">
              <div className="ex-ill" aria-hidden="true">🗑</div>
              <h2 id="ex-t" className="ex-title">
                {status === "expired"
                  ? "These previews were deleted after 24 hours."
                  : status === "deleted"
                    ? "Your photos and previews are deleted."
                    : "These previews are only available on the browser that made them."}
              </h2>
              <p className="sub" data-testid="expired-copy">
                {status === "expired"
                  ? "For privacy, photos and AI previews are deleted 24 hours after upload. Nothing is wrong with your browser. If you downloaded a preview, it's still in your downloads."
                  : status === "deleted"
                    ? "You chose Delete now, so we deleted your photos, previews and saved estimate inputs. If you downloaded a preview, it's still in your downloads."
                    : "Photos and AI previews are private to the browser that uploaded them, and there's no link to them. If you downloaded a preview, it's still in your downloads."}
              </p>
              {status === "expired" ? (
                <p className="sub" data-testid="other-browser-line">Opened this on another browser or device? Previews are only available on the browser that made them.</p>
              ) : null}
              <div className="acts">
                <button type="button" className="btn pri" onClick={() => { setStatus("ok"); setStage("pick"); setView(null) }}>Start again</button>
                <Link className="btn sec" href={estimateHref}>Back to the {job === "painting" ? "painting" : job} estimate</Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap">
      <p className="sr-only" aria-live="polite">{live}</p>
      <div className="g12">
        {stage === "pick" ? (
          <>
            <div className="s7">
              <section className="card viz" id="visualize" aria-labelledby="vh">
                <h2 id="vh">1. Add photos of your {noun}</h2>
                <p className="sub">Up to 4 photos. JPG, PNG, HEIC or WebP, up to 15 MB each.</p>
                <div
                  className="drop"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    void addFiles(e.dataTransfer.files)
                  }}
                >
                  <div className="ic" aria-hidden="true">⇪</div>
                  <h3><span className="ptr">Drag photos here</span><span className="touch">Add photos of your {noun}</span></h3>
                  <p className="or">or</p>
                  <div className="acts">
                    <label className="btn pri">
                      <input type="file" className="sr-only" accept="image/*" capture="environment" onChange={(e) => { void addFiles(e.target.files); e.target.value = "" }} disabled={busyUpload} />
                      Take a photo
                    </label>
                    <label className="btn sec">
                      <input type="file" className="sr-only" accept="image/jpeg,image/png,image/heic,image/webp" multiple onChange={(e) => { void addFiles(e.target.files); e.target.value = "" }} disabled={busyUpload} />
                      Choose from library
                    </label>
                  </div>
                  {busyUpload ? <p className="hint" role="status">Uploading…</p> : null}
                </div>
                {view && view.photos.length > 0 ? (
                  <div className="thumbs">
                    {view.photos.map((p, i) => (
                      <div key={p.id} className={"thumb" + (p.id === photo?.id ? " sel" : "") + (quality[p.id]?.tag ? " bad" : "")}>
                        <button type="button" className="sr-only-focusable" style={{ position: "absolute", inset: 0, opacity: 0 }} aria-label={"Use photo " + (i + 1)} onClick={() => setSelPhoto(p.id)} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgSrc(p.id)} alt={"Photo " + (i + 1)} onError={checkGone} />
                        {p.id === photo?.id ? <span className="tag">Selected</span> : quality[p.id]?.tag ? <span className="tag" style={{ color: "var(--tape-deep)" }}>{quality[p.id]?.tag}</span> : null}
                        <button type="button" className="x" aria-label={"Remove photo " + (i + 1)} onClick={() => void removePhoto(p.id)}>✕</button>
                      </div>
                    ))}
                  </div>
                ) : null}
                {msg ? (
                  <p className={"msg " + msg.kind} role={msg.kind === "err" ? "alert" : "status"}><span className="ic">!</span>{msg.text}</p>
                ) : null}
                <div className="tips" data-testid="viz-tips">
                  <h3>Tips for a good preview</h3>
                  <ul>{options.tips.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
                <div className="privacy">
                  <span aria-hidden="true">🔒</span>
                  <span data-testid="viz-privacy">
                    <b>Your photos stay private:</b> never public, never used for marketing. To make your previews we send them to OpenAI&apos;s image service, and nowhere else. We strip location data first and delete our copies 24 hours after upload; OpenAI handles its copy under its own data policy. Download any preview you want to keep. No account or email needed.{" "}
                    <Link href="/privacy#ai-previews">How we handle AI preview photos</Link>
                  </span>
                </div>
              </section>
            </div>
            <div className="s5 sticky">
              <section className="card viz" aria-labelledby="vo">
                <h2 id="vo">2. Pick what to try</h2>
                <p className="sub">Choose up to {options.maxMaterials} to compare.</p>
                <fieldset className="field">
                  <legend className="label">{options.materialLabel}</legend>
                  <div className="rcards">
                    {options.materials.map((m) => {
                      const on = materials.includes(m.id)
                      return (
                        <label key={m.id} className={"rc" + (on ? " on" : "")} style={{ minHeight: 56 }}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() =>
                              setMaterials((cur) => (on ? (cur.length > 1 ? cur.filter((x) => x !== m.id) : cur) : cur.length >= options.maxMaterials ? [...cur.slice(1), m.id] : [...cur, m.id]))
                            }
                          />
                          <span className="dot" aria-hidden="true" style={{ borderRadius: 6 }} />
                          <span><span className="t">{m.label}</span></span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
                <fieldset className="field">
                  <legend className="label">{options.colorLabel} <span className="hint" style={{ fontWeight: 400 }}>(up to {materials.length > 1 ? 2 : 4})</span></legend>
                  <div className="swatches">
                    {options.colors.map((c) => {
                      const on = colors.includes(c.id)
                      const max = materials.length > 1 ? 2 : 4
                      return (
                        <label key={c.id} className={"sw" + (on ? " on" : "")}>
                          <input
                            type="checkbox"
                            className="sr-only"
                            checked={on}
                            onChange={() => setColors((cur) => (on ? (cur.length > 1 ? cur.filter((x) => x !== c.id) : cur) : cur.length >= max ? [...cur.slice(1), c.id] : [...cur, c.id]))}
                          />
                          <i style={{ background: c.hex }} aria-hidden="true" />
                          {c.label}
                        </label>
                      )
                    })}
                  </div>
                  {options.colorNote ? <p className="src-note">{options.colorNote}</p> : null}
                </fieldset>
                <button type="button" className="btn pri block" style={{ marginTop: 24 }} disabled={!photo || previewsLeft === 0} aria-describedby={!photo ? "viz-need-photo" : undefined} onClick={create}>
                  Create {variants.length} {variants.length === 1 ? "preview" : "previews"}
                </button>
                {!photo ? <p className="hint" id="viz-need-photo">Add a photo first.</p> : null}
                <p className="quota">You can create 12 previews in this session. {previewsLeft} left.</p>
                {hasRenders(view) ? <p><button type="button" className="linkbtn" onClick={() => setStage("gallery")}>Back to your previews</button></p> : null}
                <p className="fine">AI previews show roughly how it could look. They are not an exact result or a product match, and they don&apos;t change your price estimate.</p>
              </section>
            </div>
          </>
        ) : stage === "gallery" ? (
          <>
            <div className="s8">
              <section className="card viz" aria-labelledby="vg">
                <p className="expiryline"><span aria-hidden="true">⏱</span> Saved on this browser · <b>{deleted}</b> (24 hours after upload)</p>
                <div className="r-top">
                  <h2 id="vg">Your previews</h2>
                  <span className="badge ai">AI preview, not an exact result</span>
                </div>
                <p className="sub">
                  Drag the handle to compare.{photo && view ? " Photo " + (view.photos.indexOf(photo) + 1) + " of " + view.photos.length : ""}{render ? " · " + render.label + "." : ""}
                </p>
                <p className="sr-only" aria-live="polite">{statusLine}{slow ? " Still working. You can keep browsing your estimate; we'll keep these here." : ""}</p>
                {statusLine ? (
                  <p className="hint" aria-hidden="true">
                    {statusLine} {slow ? "Still working. You can keep browsing your estimate; we'll keep these here." : ""}{" "}
                    <button type="button" className="linkbtn" onClick={() => { cancelRef.current = true }}>Cancel</button>
                  </p>
                ) : null}
                {photo ? (
                  <div
                    className="compare"
                    role="group"
                    aria-label="Before and after comparison"
                    ref={compareRef}
                    onPointerDown={onDown}
                    onPointerMove={onMove}
                    onPointerUp={() => { dragging.current = false }}
                    style={{ aspectRatio: photo.width + " / " + photo.height, touchAction: "pan-y" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="layer" src={imgSrc(photo.id)} alt={"Your photo " + (view!.photos.indexOf(photo) + 1)} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={checkGone} />
                    {render ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="layer after" src={imgSrc(render.id)} alt={"AI preview: " + render.label} style={{ width: "100%", height: "100%", objectFit: "cover", clipPath: "inset(0 0 0 " + pos + "%)" }} onError={checkGone} />
                        <span className="lab b">Before</span>
                        <span className="lab a">AI preview</span>
                        <div className="handle" style={{ left: pos + "%" }}>
                          <div
                            className="knob"
                            role="slider"
                            tabIndex={0}
                            aria-label="Comparison position"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={100 - pos}
                            aria-valuetext={100 - pos + "% showing the AI preview"}
                            onKeyDown={onKnobKey}
                          >
                            ⇔
                          </div>
                        </div>
                      </>
                    ) : (
                      <span className="lab b">{pending.some((p) => p.photoId === photo.id && p.state !== "failed") ? "Rendering…" : "Before"}</span>
                    )}
                    <div className="ailab"><span>AI preview, not an exact result</span></div>
                  </div>
                ) : null}
                <div className="variants" role="radiogroup" aria-label="Preview variants">
                  {renders.map((r, i) => (
                    <div key={r.id}>
                      <div
                        id={"var-" + r.id}
                        className={"thumb" + (r.id === render?.id ? " sel" : "")}
                        role="radio"
                        aria-checked={r.id === render?.id}
                        aria-label={r.label}
                        tabIndex={r.id === render?.id ? 0 : -1}
                        onClick={() => setSelRender(r.id)}
                        onKeyDown={(e) => onVariantKey(e, i)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imgSrc(r.id)} alt="" onError={checkGone} />
                      </div>
                      <span className="cap">{r.label}</span>
                    </div>
                  ))}
                  {pending.filter((p) => p.photoId === photo?.id).map((p) => (
                    <div key={p.key}>
                      <div className="thumb sk" aria-hidden="true">
                        <span className="tag">{p.state === "failed" ? "Didn't work" : "Rendering…"}</span>
                      </div>
                      <span className="cap">
                        {p.state === "failed" ? (
                          <>
                            {p.error ?? "This preview didn't work."}{" "}
                            <button type="button" className="linkbtn" onClick={() => { setPending((ps) => ps.filter((x) => x.key !== p.key)); void runRenders([{ photoId: p.photoId, materialId: p.materialId, colorId: p.colorId }]) }}>Try again</button>
                          </>
                        ) : (
                          p.label
                        )}
                      </span>
                    </div>
                  ))}
                </div>
                {msg ? <p className={"msg " + msg.kind} role="alert"><span className="ic">!</span>{msg.text}</p> : null}
                <div className="acts">
                  <button type="button" className="btn pri" disabled={allRenders.length === 0} onClick={() => void openSharePanel("gallery")}>Share previews</button>
                  {render ? <a className="btn sec" href={imgSrc(render.id, true)} download>Download this preview</a> : null}
                  {render ? (
                    <button type="button" className="btn sec" disabled={previewsLeft === 0} onClick={() => void runRenders([{ photoId: render.photoId, materialId: render.materialId, colorId: render.colorId }])}>Try again</button>
                  ) : null}
                  <button type="button" className="btn sec" onClick={() => setStage("pick")}>Change options</button>
                </div>
                <p className="sharenote">Sends from your device. Your photos on BuildItCost are still deleted <b>{deletedAt}</b>.</p>
                <p className="quota">{previewsLeft} of 12 previews left in this session. Downloads carry a small &quot;AI preview&quot; mark and are how you keep a preview after it&apos;s deleted.</p>
              </section>
            </div>
            {sideCard}
          </>
        ) : (
          <>
            <div className="s8">
              <section className="card viz sharepanel" role="dialog" aria-labelledby="sh">
                <div className="r-top">
                  <h2 id="sh" style={{ fontSize: 22 }}>Share your previews</h2>
                  <button type="button" className="iconbtn" aria-label="Close share" onClick={() => setStage("gallery")}>✕</button>
                </div>
                {nativeOk ? null : <p className="sub">{shareFailed ? "Sharing didn't work here. Download the images instead." : "Your browser can't attach images to its share menu, so send them in two steps."}</p>}
                <fieldset className="sharepick">
                  <legend className="label">Which previews to include?</legend>
                  {(view?.photos ?? []).filter((p) => p.renders.length > 0).map((p) => (
                    <div key={p.id}>
                      {view!.photos.filter((x) => x.renders.length > 0).length > 1 ? <p className="hint">Photo {view!.photos.indexOf(p) + 1}</p> : null}
                      <div className="pickgrid">
                        {p.renders.map((r) => {
                          const on = picks.includes(r.id)
                          return (
                            <label key={r.id} className={"pick" + (on ? " on" : "")}>
                              <input type="checkbox" className="sr-only" checked={on} disabled={!on && picks.length >= 4} onChange={() => { setFiles(null); setPicks((cur) => (on ? cur.filter((x) => x !== r.id) : cur.length >= 4 ? cur : [...cur, r.id])) }} />
                              <span className="pthumb">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={imgSrc(r.id)} alt="" onError={checkGone} />
                                <span className="pchk" aria-hidden="true">{on ? "✓" : ""}</span>
                              </span>
                              <span className="cap">{r.label}</span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                  <p className="hint">Each image carries a small &quot;AI preview, not an exact result&quot; mark. Up to 4 per share.</p>
                </fieldset>
                {nativeOk ? (
                  <div className="acts">
                    <button type="button" className="btn pri" disabled={!files} onClick={() => void nativeShare()}>Share {picks.length} {picks.length === 1 ? "preview" : "previews"}</button>
                  </div>
                ) : (
                  <ol className="steps2">
                    <li>
                      <b>1. {picks.length === 1 ? "Download the image" : "Download images"}</b>
                      <div className="acts">
                        {picks.length === 1 ? (
                          <button type="button" className="btn pri" disabled={!files} onClick={downloadEach}>Download image</button>
                        ) : (
                          <>
                            <button type="button" className="btn pri" disabled={!files || picks.length === 0} onClick={() => void downloadZip()}>
                              Download {picks.length} images (.zip)
                            </button>
                            <button type="button" className="btn sec" disabled={!files || picks.length === 0} onClick={downloadEach}>Download separately</button>
                          </>
                        )}
                      </div>
                    </li>
                    <li>
                      <b>2. Copy estimate summary</b>
                      <div className="acts">
                        <button type="button" className="btn sec" disabled={!estimate} onClick={() => void copySummary()}>Copy estimate summary</button>
                      </div>
                      {copyBox ? (
                        <div>
                          <label className="label" htmlFor="share-text">Select and copy</label>
                          <textarea id="share-text" readOnly value={text} rows={4} style={{ width: "100%" }} onFocus={(e) => e.currentTarget.select()} />
                        </div>
                      ) : null}
                    </li>
                  </ol>
                )}
                {estimate ? (
                  <div className="sharetext">
                    <p className="k">Also sent as text</p>
                    <p className="t">{estimate.summary}</p>
                    <p className="u">{estimate.url.replace(/^https?:\/\//, "")}</p>
                    <p className="hint">
                      The link opens the estimator with these inputs{estimate.zipIncluded ? ", including the ZIP code you entered" : ""}. It has no photos and no link to your previews.
                    </p>
                  </div>
                ) : (
                  <p className="hint">Open the estimator first to add a price summary to what you share.</p>
                )}
                {!nativeOk && estimate ? (
                  <p className="fine">
                    Or{" "}
                    <a href={mailtoHref("My " + noun + " estimate and AI previews", text)} onClick={() => track("share_fallback_used", { job, action: "mailto", count: picks.length })}>
                      open your email app
                    </a>{" "}
                    with the summary and link. Email can&apos;t carry the images, so attach the downloaded files yourself. BuildItCost never asks for or stores an email address.
                  </p>
                ) : null}
                <p className="sharenote">Sends from your device. Your photos on BuildItCost are still deleted <b>{deletedAt}</b>.</p>
              </section>
            </div>
            {sideCard}
          </>
        )}
      </div>
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  )
}
