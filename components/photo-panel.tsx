"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DeletePhotoButton } from "@/components/delete-photo-button"
import { applyAnalysis, type AnalysisAcceptance } from "@/lib/vision/apply"
import { sampleKitchenAnalysis } from "@/lib/vision/sample"
import { confidenceLabel, type PhotoAnalysis } from "@/lib/vision/schema"
import type { EstimateInput } from "@/lib/types"

const KINDS = [
  { id: "photo", label: "Photo of the space" },
  { id: "sketch", label: "Hand-drawn sketch" },
  { id: "tape", label: "Tape measure" },
  { id: "plan", label: "Existing floor plan" },
] as const

interface SavedPhoto {
  id: string
  kind: string
  width: number
  height: number
}

export function PhotoPanel({
  input,
  onPatch,
  onApply,
}: {
  input: EstimateInput
  onPatch: (patch: Partial<EstimateInput>) => void
  onApply: (next: EstimateInput) => void
}) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("photo")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [unconfigured, setUnconfigured] = useState(false)
  const [analysis, setAnalysis] = useState<PhotoAnalysis | null>(null)
  const [sample, setSample] = useState(false)
  const [acceptType, setAcceptType] = useState(true)
  const [acceptDims, setAcceptDims] = useState(true)
  const [acceptOpenings, setAcceptOpenings] = useState(true)
  const [lengthFt, setLengthFt] = useState("")
  const [widthFt, setWidthFt] = useState("")
  const [heightFt, setHeightFt] = useState("")
  const [lineIds, setLineIds] = useState<string[]>([])

  const photos = input.photoIds ?? []

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    setError("")
    setUnconfigured(false)
    const form = new FormData()
    form.set("kind", kind)
    for (const file of Array.from(files)) form.append("files", file)
    const response = await fetch("/api/photos", { method: "POST", body: form })
    const body = (await response.json()) as { photos?: SavedPhoto[]; error?: string }
    setBusy(false)
    if (!response.ok || !body.photos) {
      setError(body.error || "The upload failed.")
      return
    }
    onPatch({ photoIds: [...photos, ...body.photos.map((photo) => photo.id)].slice(0, 8) })
  }

  function openAnalysis(next: PhotoAnalysis, isSample: boolean) {
    setAnalysis(next)
    setSample(isSample)
    setAcceptType(Boolean(next.projectType))
    setAcceptDims(next.dimensions.reliable)
    setAcceptOpenings(next.openings.length > 0 && next.dimensions.reliable)
    setLengthFt(next.dimensions.lengthFt?.toString() ?? "")
    setWidthFt(next.dimensions.widthFt?.toString() ?? "")
    setHeightFt(next.dimensions.heightFt?.toString() ?? "")
    setLineIds(next.suggestedLines.map((line) => line.id))
  }

  async function analyze() {
    if (photos.length === 0) {
      setError("Upload a photo first.")
      return
    }
    setBusy(true)
    setError("")
    const response = await fetch("/api/photos/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoIds: photos }),
    })
    const body = (await response.json()) as {
      configured?: boolean
      analysis?: PhotoAnalysis
      error?: string
      message?: string
    }
    setBusy(false)
    if (body.configured === false) {
      setUnconfigured(true)
      setAnalysis(null)
      return
    }
    if (!response.ok || !body.analysis) {
      setError(body.error || "The photos could not be analyzed.")
      return
    }
    setUnconfigured(false)
    openAnalysis(body.analysis, false)
  }

  function apply() {
    if (!analysis) return
    const acceptance: AnalysisAcceptance = {
      projectType: acceptType,
      dimensions: acceptDims,
      openings: acceptOpenings,
      lineIds,
      projectTypeValue: analysis.projectType,
      lengthFt: numberOrNull(lengthFt),
      widthFt: numberOrNull(widthFt),
      heightFt: numberOrNull(heightFt),
    }
    onApply(applyAnalysis(input, analysis, acceptance))
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-4" aria-labelledby="photo-analysis-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="photo-analysis-heading" className="text-xl">Photos</h2>
        <p className="text-xs text-muted-foreground">JPEG, PNG, or WebP, up to 8 MB each.</p>
      </div>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
        Add photos of the space, a hand-drawn sketch, or a tape measure. Include a reference of known size, such as a standard 3 ft door or a tape, so scale is easier to judge. Photos stay off the public page unless you opt in.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          What is this
          <select
            className="h-9 rounded-lg border border-input bg-card px-2"
            value={kind}
            onChange={(event) => setKind(event.target.value as (typeof KINDS)[number]["id"])}
          >
            {KINDS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border px-3 text-sm">
          Choose files
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event) => {
              void upload(event.target.files)
              event.target.value = ""
            }}
          />
        </label>
        <Button type="button" variant="secondary" disabled={busy || photos.length === 0} onClick={() => void analyze()}>
          {busy ? "Working…" : "Analyze photos"}
        </Button>
      </div>
      {photos.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {photos.map((id) => (
            <li key={id} className="grid gap-1">
              {/* Workspace preview only. Public pages omit these unless sharePhotos is on. */}
              <Image src={`/api/photos/${id}`} alt="Uploaded project photo" width={112} height={80} unoptimized className="h-20 w-28 rounded-md border border-border object-cover" />
              <DeletePhotoButton id={id} onDeleted={() => onPatch({ photoIds: photos.filter((item) => item !== id) })} />
            </li>
          ))}
        </ul>
      ) : null}
      <label className="mt-3 flex items-start gap-2 text-sm">
        <Checkbox checked={Boolean(input.sharePhotos)} onCheckedChange={(checked) => onPatch({ sharePhotos: checked })} />
        <span>Show these photos on the public estimate page. Leave this off to keep them private.</span>
      </label>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
      {unconfigured ? (
        <div className="mt-3 rounded-lg border border-dashed border-border bg-muted/50 px-3 py-3 text-sm leading-6">
          <p className="font-medium">AI analysis is not configured.</p>
          <p className="text-muted-foreground">
            The photos are saved. Add OPENAI_API_KEY or ANTHROPIC_API_KEY to read them. You can still type the room size, or look at a sample review that is not based on your photos.
          </p>
          <Button type="button" className="mt-2" variant="outline" onClick={() => openAnalysis(sampleKitchenAnalysis(), true)}>
            Review a sample analysis
          </Button>
        </div>
      ) : null}
      {analysis ? (
        <AnalysisReview
          analysis={analysis}
          sample={sample}
          acceptType={acceptType}
          setAcceptType={setAcceptType}
          acceptDims={acceptDims}
          setAcceptDims={setAcceptDims}
          acceptOpenings={acceptOpenings}
          setAcceptOpenings={setAcceptOpenings}
          lengthFt={lengthFt}
          widthFt={widthFt}
          heightFt={heightFt}
          setLengthFt={setLengthFt}
          setWidthFt={setWidthFt}
          setHeightFt={setHeightFt}
          lineIds={lineIds}
          setLineIds={setLineIds}
          onApply={apply}
        />
      ) : null}
    </section>
  )
}

function AnalysisReview(props: {
  analysis: PhotoAnalysis
  sample: boolean
  acceptType: boolean
  setAcceptType: (value: boolean) => void
  acceptDims: boolean
  setAcceptDims: (value: boolean) => void
  acceptOpenings: boolean
  setAcceptOpenings: (value: boolean) => void
  lengthFt: string
  widthFt: string
  heightFt: string
  setLengthFt: (value: string) => void
  setWidthFt: (value: string) => void
  setHeightFt: (value: string) => void
  lineIds: string[]
  setLineIds: (value: string[]) => void
  onApply: () => void
}) {
  const { analysis } = props
  const dimsOk = analysis.dimensions.reliable
  return (
    <div className="mt-4 grid gap-4 rounded-xl border border-border bg-card p-3">
      <p className="text-sm font-medium text-primary">AI estimate — please verify</p>
      {props.sample ? (
        <p className="text-sm text-muted-foreground">This sample is not an analysis of your photos. It shows how accepted values fill the sketch and the material list.</p>
      ) : null}
      <p className="text-sm leading-6">{analysis.summary}</p>
      <label className="flex items-start gap-2 text-sm">
        <Checkbox checked={props.acceptType} onCheckedChange={props.setAcceptType} disabled={!analysis.projectType} />
        <span>
          Room type: {analysis.projectType ?? "Not identified"}{" "}
          <Confidence value={analysis.projectTypeConfidence} />
        </span>
      </label>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">
          Dimensions <Confidence value={analysis.dimensions.confidence} />
        </legend>
        <p className="text-sm text-muted-foreground">{analysis.dimensions.note}</p>
        {dimsOk ? (
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={props.acceptDims} onCheckedChange={props.setAcceptDims} />
            Use these dimensions for the sketch and materials list
          </label>
        ) : (
          <>
            <p className="text-sm">Dimensions could not be determined reliably. Enter length, width, and ceiling height yourself.</p>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={props.acceptDims} onCheckedChange={props.setAcceptDims} />
              Use the dimensions I entered below
            </label>
          </>
        )}
        <div className="grid grid-cols-3 gap-2">
          <Label className="grid gap-1">Length
            <Input inputMode="decimal" value={props.lengthFt} onChange={(event) => props.setLengthFt(event.target.value)} />
          </Label>
          <Label className="grid gap-1">Width
            <Input inputMode="decimal" value={props.widthFt} onChange={(event) => props.setWidthFt(event.target.value)} />
          </Label>
          <Label className="grid gap-1">Height
            <Input inputMode="decimal" value={props.heightFt} onChange={(event) => props.setHeightFt(event.target.value)} />
          </Label>
        </div>
      </fieldset>
      {analysis.openings.length > 0 ? (
        <label className="flex items-start gap-2 text-sm">
          <Checkbox checked={props.acceptOpenings} onCheckedChange={props.setAcceptOpenings} disabled={!dimsOk} />
          <span>
            Openings: {analysis.openings.map((opening) => `${opening.kind} ${opening.widthFt} ft`).join(", ")}
          </span>
        </label>
      ) : null}
      {analysis.existingMaterials.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium">Existing materials</h3>
          <ul className="mt-1 text-sm leading-6 text-muted-foreground">
            {analysis.existingMaterials.map((item) => (
              <li key={item.name}>{item.name} — {item.condition} ({item.where}) <Confidence value={item.confidence} /></li>
            ))}
          </ul>
        </div>
      ) : null}
      {analysis.fixtures.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium">Fixtures</h3>
          <ul className="mt-1 text-sm leading-6 text-muted-foreground">
            {analysis.fixtures.map((item) => (
              <li key={item.name}>{item.name}. {item.notes} <Confidence value={item.confidence} /></li>
            ))}
          </ul>
        </div>
      ) : null}
      {analysis.scope.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium">Proposed scope</h3>
          <ul className="mt-1 text-sm leading-6">
            {analysis.scope.map((item) => (
              <li key={item.title}><span className="font-medium">{item.title}.</span> {item.detail}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {analysis.suggestedLines.length > 0 ? (
        <fieldset>
          <legend className="text-sm font-medium">Suggested material lines</legend>
          <ul className="mt-2 grid gap-2">
            {analysis.suggestedLines.map((line) => {
              const checked = props.lineIds.includes(line.id)
              return (
                <li key={line.id}>
                  <label className="flex items-start gap-2 text-sm">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(value) => {
                        props.setLineIds(value ? [...props.lineIds, line.id] : props.lineIds.filter((id) => id !== line.id))
                      }}
                    />
                    <span>
                      {line.name} — {line.quantity} {line.unit} <Confidence value={line.confidence} />
                      <span className="mt-0.5 block text-xs text-muted-foreground">{line.note}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
      ) : null}
      <Button type="button" onClick={props.onApply}>Apply selected values</Button>
    </div>
  )
}

function Confidence({ value }: { value: number }) {
  const label = confidenceLabel(value)
  return <span className="text-xs text-muted-foreground">({label} confidence, {Math.round(value * 100)}%)</span>
}

function numberOrNull(value: string): number | null {
  if (!value.trim()) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}
