"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { DeletePhotoButton } from "@/components/delete-photo-button"
import { projectMeta } from "@/data/projects"
import { sampleKitchenAnalysis } from "@/lib/vision/sample"
import type { PhotoAnalysis } from "@/lib/vision/schema"
import type { ProjectType } from "@/lib/types"

export function PhotoStartEntry() {
  const router = useRouter()
  return (
    <PhotoStart
      onUse={(result) => {
        const params = new URLSearchParams({
          step: "2",
          type: result.type,
          length: String(result.lengthFt),
          width: String(result.widthFt),
        })
        router.push(`/start?${params.toString()}`)
      }}
    />
  )
}

export function PhotoStart({
  onUse,
}: {
  onUse: (result: { type: ProjectType; lengthFt: number; widthFt: number; note: string }) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [analysis, setAnalysis] = useState<PhotoAnalysis | null>(null)
  const [photoId, setPhotoId] = useState("")
  const [sample, setSample] = useState(false)

  async function upload(file: File | null) {
    if (!file) return
    setBusy(true)
    setError("")
    setSample(false)
    setPhotoId("")
    const form = new FormData()
    form.set("kind", "photo")
    form.append("files", file)
    const uploaded = await fetch("/api/photos", { method: "POST", body: form })
    const saved = (await uploaded.json()) as { photos?: { id: string }[]; error?: string }
    if (!uploaded.ok || !saved.photos?.[0]) {
      setBusy(false)
      setError(saved.error || "The photo could not be saved. It stays private either way.")
      return
    }
    setPhotoId(saved.photos[0].id)
    const response = await fetch("/api/photos/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoIds: [saved.photos[0].id] }),
    })
    const body = (await response.json()) as { configured?: boolean; analysis?: PhotoAnalysis; message?: string; error?: string }
    setBusy(false)
    if (body.configured === false) {
      setError(body.message || "Photo reading is not configured.")
      return
    }
    if (!response.ok || !body.analysis) {
      setError(body.error || "The photo could not be read.")
      return
    }
    setAnalysis(body.analysis)
  }

  function showSample() {
    setSample(true)
    setError("")
    setAnalysis(sampleKitchenAnalysis())
  }

  const type = analysis?.projectType
  const dims = analysis?.dimensions
  const canUse = Boolean(type && dims && dims.lengthFt && dims.widthFt && (dims.reliable || sample))

  return (
    <div className="rounded-2xl border border-dashed border-line bg-white p-5">
      <h2 className="font-display text-[22px] font-bold">Start from a photo</h2>
      <p className="mt-1 text-[14.5px] leading-6 text-ink-soft">The photo stays private. It is not published, and it is not put on the share link. You confirm the suggestion before the list is built.</p>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-ink px-5 font-semibold text-white">
        {busy ? "Reading…" : "Choose a photo"}
        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(event) => void upload(event.target.files?.[0] ?? null)} />
      </label>
      <button type="button" onClick={showSample} className="mt-3 block text-[14px] font-semibold text-brick">See the sample kitchen reading</button>
      {error ? <p className="mt-3 text-[14px] text-ink-soft">{error}</p> : null}
      {photoId && !sample && !(analysis && type) ? (
        <div className="mt-3">
          <DeletePhotoButton id={photoId} onDeleted={() => { setPhotoId(""); setAnalysis(null) }} />
        </div>
      ) : null}
      {analysis && type ? (
        <div className="mt-4 rounded-xl bg-sand p-4">
          {sample ? <p className="text-[12px] font-semibold tracking-wide text-ink-mute uppercase">Sample reading, not your photo</p> : null}
          <p className="mt-1 font-medium">Looks like a {projectMeta(type).name.toLowerCase()}.</p>
          <p className="mt-1 text-[14px] text-ink-soft">{analysis.summary || dims?.note}</p>
          {dims?.lengthFt && dims.widthFt ? <p className="mono mt-2">{dims.lengthFt}×{dims.widthFt} ft{dims.reliable ? "" : " · scale is a guess, confirm it"}</p> : <p className="mt-2 text-[14px]">No reliable size in this reading. You can still pick the type and enter the size.</p>}
          {photoId && !sample ? (
            <div className="mt-3">
              <DeletePhotoButton id={photoId} onDeleted={() => { setPhotoId(""); setAnalysis(null) }} />
            </div>
          ) : null}
          <button
            type="button"
            disabled={!canUse}
            onClick={() => {
              if (!type || !dims?.lengthFt || !dims.widthFt) return
              onUse({ type, lengthFt: dims.lengthFt, widthFt: dims.widthFt, note: dims.note })
            }}
            className="mt-3 inline-flex min-h-11 items-center rounded-full bg-brick px-5 font-semibold text-white disabled:opacity-40"
          >
            Use this and continue
          </button>
        </div>
      ) : null}
    </div>
  )
}
