"use client"

import { useEffect, useMemo, useReducer, useRef, useState, type Dispatch, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { publishEstimate } from "@/app/actions"
import { FloorPlan } from "@/components/floor-plan"
import { PhotoPanel } from "@/components/photo-panel"
import { EstimateDocument } from "@/components/estimate-document"
import { RoomPreview } from "@/components/room-preview"
import { Disclaimer } from "@/components/disclaimer"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { planFor } from "@/data/plans"
import { floorMaterialLabel, projectList, projectMeta, tierLabel } from "@/data/projects"
import { downloadCsv, estimateToCsv } from "@/lib/csv"
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts"
import { computeEstimate, createInput, parseChoice } from "@/lib/estimate"
import { cabinetFinishes, counterFinishes, floorFinishes, roofFinishes, wallFinishes } from "@/lib/finishes"
import { formatMoney, formatPercent, formatQty, formatUnitPrice } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { buyPackages } from "@/lib/waste-copy"
import { regionById, regionFromZip, regions } from "@/lib/regions"
import { buildSlug, buildTitle } from "@/lib/content"
import { workspaceReducer } from "@/lib/workspace-state"
import type { EstimateInput, FloorMaterial, ProjectType } from "@/lib/types"

const floorFromFinish: Partial<Record<EstimateInput["finishes"]["floor"], FloorMaterial>> = {
  oak: "engineered",
  walnut: "engineered",
  "gray-tile": "tile",
  "white-tile": "tile",
  carpet: "carpet",
  lvp: "lvp",
}

const TABS = ["sketch", "takeoff", "preview", "plan"] as const

export function Workspace({
  initial,
  defaultType,
  source,
  initialTab,
}: {
  initial: EstimateInput | null
  defaultType?: ProjectType
  source: { title: string; slug: string } | null
  initialTab?: string
}) {
  const router = useRouter()
  const [input, dispatch] = useReducer(
    workspaceReducer,
    initial ?? createInput(defaultType ?? "kitchen"),
  )
  const [tab, setTab] = useState(TABS.includes(initialTab as (typeof TABS)[number]) ? (initialTab as (typeof TABS)[number]) : "sketch")
  const [publishOpen, setPublishOpen] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState("")
  const estimate = useMemo(() => computeEstimate(input), [input])
  const plan = planFor(input.projectType)
  const draftPhase = useRef<"init" | "ready">("init")
  // When the visitor first touched the form, so the server can tell a considered publish from a click-through.
  const engagedSince = useRef<number | null>(null)
  const touched = useRef(false)
  const lastInput = useRef(input)

  useEffect(() => {
    if (draftPhase.current === "init") {
      draftPhase.current = "ready"
      engagedSince.current = Date.now()
      if (!initial) {
        const draft = loadDraft()
        if (draft?.projectType) {
          dispatch({ type: "replace", input: draft })
          return
        }
      }
    }
    if (!source) saveDraft(input)
    if (!touched.current && lastInput.current !== input && draftPhase.current === "ready") {
      touched.current = true
      engagedSince.current = Date.now()
    }
    lastInput.current = input
  }, [input, initial, source])

  function setDimension(key: "lengthFt" | "widthFt", value: string) {
    if (value.trim() === "") return
    const number = Number(value)
    if (!Number.isFinite(number)) return
    const meta = projectMeta(input.projectType)
    if (key === "widthFt" && meta.heightFromWidth) {
      dispatch({ type: "patch", patch: { widthFt: number, heightFt: number } })
      return
    }
    dispatch({ type: "patch", patch: { [key]: number } })
  }

  function setNumber(key: "lengthFt" | "widthFt" | "heightFt" | "pitchRise" | "coats" | "cabinetRunFt", value: string) {
    if (value.trim() === "") return
    const number = Number(value)
    if (!Number.isFinite(number)) return
    if (key === "cabinetRunFt") {
      dispatch({ type: "patch", patch: { cabinetRunFt: number } })
      return
    }
    dispatch({ type: "patch", patch: { [key]: number } })
  }

  async function onPublish() {
    setPublishing(true)
    setError("")
    const result = await publishEstimate(input, { formEngagedMs: engagedSince.current == null ? undefined : Date.now() - engagedSince.current })
    setPublishing(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    clearDraft()
    router.push(`/estimates/${result.slug}`)
  }

  const title = buildTitle(input, estimate)
  const slugPreview = buildSlug(input, estimate, "•••••")

  return (
    <div>
      <div className="print-only px-4 py-6">
        <EstimateDocument
          title={title}
          input={input}
          lines={estimate.lines}
          materialTotal={estimate.materialTotal}
          laborLow={estimate.laborLow}
          laborHigh={estimate.laborHigh}
          laborBasis={estimate.laborBasis}
          floorArea={estimate.floorArea}
          regionLabel={estimate.regionLabel}
          multiplier={estimate.multiplier}
          narrative=""
        />
      </div>

      <div className="print:hidden">
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-xs tracking-wide text-muted-foreground uppercase">Project workspace</p>
              <p className="font-display text-lg leading-tight">{projectMeta(input.projectType).name}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => window.print()}>
                Print summary
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => downloadCsv(`${slugPreview}.csv`, estimateToCsv(estimate.lines, estimate.materialTotal))}
              >
                Export CSV
              </Button>
              <Button type="button" onClick={() => setPublishOpen(true)}>
                Publish page
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 pt-5">
          <PhotoPanel
            input={input}
            onPatch={(patch) => dispatch({ type: "patch", patch })}
            onApply={(next) => dispatch({ type: "replace", input: next })}
          />
        </div>

        <div className="mx-auto grid max-w-6xl min-w-0 gap-6 px-4 py-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="grid min-w-0 content-start gap-4">
            {source ? (
              <p className="rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
                Copied from <Link className="underline" href={`/estimates/${source.slug}`}>{source.title}</Link>. Publishing creates a new page.
              </p>
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">A draft of this project stays in this browser until you publish it.</p>
            )}
            <Field label="Project">
              <Select
                value={input.projectType}
                onValueChange={(value) => {
                  if (value) dispatch({ type: "setProject", projectType: value as ProjectType })
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projectList.map((project) => (
                    <SelectItem key={project.type} value={project.type}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Quality tier">
              <Select value={input.tier} onValueChange={(value) => value && dispatch({ type: "patch", patch: { tier: value as EstimateInput["tier"] } })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="budget">Budget</SelectItem>
                  <SelectItem value="midrange">Mid-range</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={dimensionLabel(input, "length") ?? "Length (ft)"}>
                <Input inputMode="decimal" value={input.lengthFt} onChange={(event) => setDimension("lengthFt", event.target.value)} />
              </Field>
              <Field label={dimensionLabel(input, "width") ?? "Width (ft)"}>
                <Input inputMode="decimal" value={input.widthFt} onChange={(event) => setDimension("widthFt", event.target.value)} />
              </Field>
            </div>
            {input.projectType === "roofing" ? (
              <Field label="Pitch, rise per 12" hint="6 is a common gable. Steeper roofs need more material.">
                <Input inputMode="decimal" value={input.pitchRise} onChange={(event) => setNumber("pitchRise", event.target.value)} />
              </Field>
            ) : dimensionLabel(input, "height") ? (
              <Field label={dimensionLabel(input, "height") ?? "Height (ft)"} hint={input.projectType === "concrete" ? "0.33 ft is 4 inches. 0.5 ft is 6 inches." : undefined}>
                <Input inputMode="decimal" value={input.heightFt} onChange={(event) => setNumber("heightFt", event.target.value)} />
              </Field>
            ) : null}
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={input.useSketch} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { useSketch: checked } })} />
              <span>Use the sketch for areas and wall lengths</span>
            </label>
            <ProjectExtras input={input} dispatch={dispatch} />
            <Field label="ZIP" hint="The first digit suggests a region. You can override it.">
              <Input
                inputMode="numeric"
                value={input.zip}
                maxLength={10}
                onChange={(event) => {
                  const zip = event.target.value
                  const match = regionFromZip(zip)
                  dispatch({
                    type: "patch",
                    patch: { zip, ...(zip.trim().length >= 5 && match ? { regionId: match.id } : {}) },
                  })
                }}
              />
            </Field>
            <Field label="Region">
              <Select value={input.regionId} onValueChange={(value) => value && dispatch({ type: "patch", patch: { regionId: value } })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {regions.map((region) => (
                    <SelectItem key={region.id} value={region.id}>
                      {region.label} ({region.multiplier}×)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="City">
                <Input value={input.city} onChange={(event) => dispatch({ type: "patch", patch: { city: event.target.value } })} />
              </Field>
              <Field label="State">
                <Input value={input.state} onChange={(event) => dispatch({ type: "patch", patch: { state: event.target.value } })} />
              </Field>
            </div>
            <div className="rounded-xl border border-border bg-card p-3" aria-live="polite">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">Estimated installed cost</p>
              <p className="font-display text-2xl whitespace-nowrap">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Materials {formatMoney(estimate.materialTotal)}. Labor range {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}.
                {estimate.laborSource ? ` Labor source: ${estimate.laborSource.label}.` : ""}
                {estimate.multiplier !== 1 ? ` Prices include ${regionById(input.regionId).label} at ${estimate.multiplier}×.` : ""}
                {" "}{installedCaption(input.projectType)}.
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            <Tabs
              value={tab}
              onValueChange={(value) => {
                const next = String(value)
                if (TABS.includes(next as (typeof TABS)[number])) setTab(next as (typeof TABS)[number])
              }}
            >
              <TabsList className="h-auto w-full flex-wrap justify-start">
                <TabsTrigger value="sketch">Sketch</TabsTrigger>
                <TabsTrigger value="takeoff" aria-label="Materials and cost">Materials</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="plan">Plan</TabsTrigger>
              </TabsList>
              <TabsContent value="sketch" className="pt-4">
                <FloorPlan sketch={input.sketch} interactive onChange={(sketch) => dispatch({ type: "setSketch", sketch })} />
                <p className="mt-3 text-sm text-muted-foreground">
                  {estimate.measured.source === "sketch"
                    ? `Sketch measurements: ${formatQty(estimate.floorArea)} sq ft of floor, ${formatQty(estimate.measured.faceLength)} linear ft of finish wall, ${formatQty(estimate.measured.openingArea)} sq ft of openings.`
                    : "Sketch measurements are off. The length and width fields are driving the materials list."}
                </p>
              </TabsContent>
              <TabsContent value="takeoff" className="pt-4">
                <Takeoff input={input} estimate={estimate} dispatch={dispatch} />
              </TabsContent>
              <TabsContent value="preview" className="pt-4">
                <Preview input={input} dispatch={dispatch} />
              </TabsContent>
              <TabsContent value="plan" className="pt-4">
                <Plan input={input} area={estimate.floorArea} dispatch={dispatch} timeline={plan.timeline(estimate.floorArea, input.tier)} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Publish this estimate</DialogTitle>
            <DialogDescription>
              Publishing creates a public page with a descriptive address. It does not ask for your name or email. Do not put personal details in room names or custom lines.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-6">{title}</p>
          <p className="text-xs break-all text-muted-foreground">/estimates/{slugPreview}</p>
          {!estimate.indexable ? (
            <p className="rounded-md bg-accent px-3 py-2 text-sm">Search engines will be asked not to index this page. {estimate.noindexReason}</p>
          ) : (
            <p className="text-sm text-muted-foreground">This page is detailed enough to be indexed. Other people can open it and copy it into their own workspace.</p>
          )}
          <Disclaimer compact />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="button" disabled={publishing} onClick={onPublish}>
            {publishing ? "Publishing…" : "Publish estimate"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function dimensionLabel(input: EstimateInput, axis: "length" | "width" | "height"): string | null {
  const labels = projectMeta(input.projectType).dimensions
  if (axis === "length") return labels?.length ?? (input.projectType === "roofing" ? "Footprint length" : "Length (ft)")
  if (axis === "width") return labels?.width ?? (input.projectType === "roofing" ? "Footprint width" : "Width (ft)")
  if (labels && labels.height === null) return null
  if (labels?.height) return labels.height
  if (input.projectType === "deck" || input.projectType === "decking") return "Height above grade (ft)"
  return "Ceiling height (ft)"
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function ProjectExtras({
  input,
  dispatch,
}: {
  input: EstimateInput
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
}) {
  if (input.projectType === "kitchen") {
    return (
      <>
        <label className="flex items-start gap-2 text-sm">
          <Checkbox checked={input.includeIsland} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { includeIsland: checked } })} />
          <span>Include an 18 sq ft island</span>
        </label>
        <Field label="Cabinet run (ft)" hint="Leave blank to estimate from the perimeter.">
          <Input
            inputMode="decimal"
            value={input.cabinetRunFt ?? ""}
            placeholder="Auto"
            onChange={(event) => {
              const value = event.target.value
              dispatch({ type: "patch", patch: { cabinetRunFt: value.trim() === "" ? null : Number(value) } })
            }}
          />
        </Field>
        <Field label="Floor material">
          <FloorSelect input={input} dispatch={dispatch} />
        </Field>
      </>
    )
  }
  if (input.projectType === "bathroom") {
    return (
      <>
        <Field label="Wet area">
          <Select value={input.fixtureSet} onValueChange={(value) => value && dispatch({ type: "patch", patch: { fixtureSet: value as EstimateInput["fixtureSet"] } })}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="alcove-tub">Alcove tub</SelectItem>
              <SelectItem value="tub-shower">Tub and shower</SelectItem>
              <SelectItem value="walk-in-shower">Walk-in shower</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Floor material">
          <FloorSelect input={input} dispatch={dispatch} />
        </Field>
      </>
    )
  }
  if (input.projectType === "flooring") {
    return (
      <Field label="Floor material">
        <FloorSelect input={input} dispatch={dispatch} />
      </Field>
    )
  }
  if (input.projectType === "painting" || input.projectType === "drywall") {
    return (
      <>
        {input.projectType === "painting" ? (
          <Field label="Coats">
            <Input inputMode="numeric" value={input.coats} onChange={(event) => dispatch({ type: "patch", patch: { coats: Number(event.target.value) || 1 } })} />
          </Field>
        ) : null}
        <label className="flex items-start gap-2 text-sm">
          <Checkbox checked={input.includeCeiling} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { includeCeiling: checked } })} />
          <span>{input.projectType === "drywall" ? "Include the ceiling" : "Paint the ceiling"}</span>
        </label>
        {input.projectType === "painting" ? (
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={input.includeTrim} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { includeTrim: checked } })} />
            <span>Include trim</span>
          </label>
        ) : null}
      </>
    )
  }
  if (input.projectType === "deck") {
    return (
      <label className="flex items-start gap-2 text-sm">
        <Checkbox checked={input.includeRailing} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { includeRailing: checked } })} />
        <span>Include railing on three sides</span>
      </label>
    )
  }
  if (input.projectType === "roofing") {
    return (
      <label className="flex items-start gap-2 text-sm">
        <Checkbox checked={input.tearOff} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { tearOff: checked } })} />
        <span>Plan on a tear-off (disposal is not in the material total)</span>
      </label>
    )
  }
  if (input.projectType === "basement") {
    return (
      <>
        <Field label="Floor material">
          <FloorSelect input={input} dispatch={dispatch} />
        </Field>
        <label className="flex items-start gap-2 text-sm">
          <Checkbox checked={input.includeEgress} onCheckedChange={(checked) => dispatch({ type: "patch", patch: { includeEgress: checked } })} />
          <span>Include an egress window unit</span>
        </label>
      </>
    )
  }
  const variants = projectMeta(input.projectType).variants
  const floorTypes = new Set<ProjectType>(["laundry", "office", "closet", "addition", "shed"])
  return (
    <>
      {variants && variants.length > 0 ? (
        <Field label="Material or layout">
          <Select
            value={input.variant || variants[0].id}
            onValueChange={(value) => {
              if (!value) return
              const patch: Partial<EstimateInput> = { variant: value }
              if (input.projectType === "fence" || input.projectType === "retaining") {
                const height = value.includes("picket") || value.endsWith("-4") ? 4 : input.projectType === "fence" ? 6 : input.heightFt
                if (input.projectType === "fence") {
                  patch.widthFt = height
                  patch.heightFt = height
                }
              }
              if (value === "slab-4") patch.heightFt = 0.33
              if (value === "slab-6") patch.heightFt = 0.5
              dispatch({ type: "patch", patch })
            }}
          >
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {variants.map((variant) => (
                <SelectItem key={variant.id} value={variant.id}>{variant.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}
      {floorTypes.has(input.projectType) ? (
        <Field label="Floor material">
          <FloorSelect input={input} dispatch={dispatch} />
        </Field>
      ) : null}
    </>
  )
}

function FloorSelect({
  input,
  dispatch,
}: {
  input: EstimateInput
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
}) {
  return (
    <Select value={input.floorMaterial} onValueChange={(value) => value && dispatch({ type: "patch", patch: { floorMaterial: value as FloorMaterial } })}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        {(Object.keys(floorMaterialLabel) as FloorMaterial[]).map((id) => (
          <SelectItem key={id} value={id}>{floorMaterialLabel[id]}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Takeoff({
  input,
  estimate,
  dispatch,
}: {
  input: EstimateInput
  estimate: ReturnType<typeof computeEstimate>
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
}) {
  const groups = new Map<string, typeof estimate.lines>()
  for (const line of estimate.lines) {
    const list = groups.get(line.category) ?? []
    list.push(line)
    groups.set(line.category, list)
  }
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl">Materials and cost</h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            Edit an order quantity, swap the material, or remove a line. Totals update immediately. Reset if you want the recipe back.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => dispatch({ type: "resetEdits" })}>
          Reset edits
        </Button>
      </div>
      {[...groups.entries()].map(([category, lines]) => (
        <section key={category}>
          <h3 className="mb-2 text-lg">{category}</h3>
          <div className="grid gap-3">
            {lines.map((line) => (
              <div key={line.id} className="rounded-xl border border-border bg-card p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{line.name}</p>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">{line.notes}</p>
                  </div>
                  <p className="font-medium">{formatMoney(line.lineTotal)}</p>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-4">
                  <p className="text-xs text-muted-foreground">Net {formatQty(line.netQuantity)} {line.unit}</p>
                  <p className="text-xs text-muted-foreground">Waste {formatPercent(line.wasteFactor)}</p>
                  <label className="text-xs text-muted-foreground">
                    Order quantity
                    <Input
                      className="mt-1"
                      inputMode="decimal"
                      defaultValue={line.orderQuantity}
                      key={`${line.id}-${line.orderQuantity}-${line.materialId}`}
                      onBlur={(event) => {
                        const quantity = Number(event.target.value)
                        if (Number.isFinite(quantity) && quantity >= 0) {
                          dispatch({ type: "editLine", id: line.id, edit: { orderQuantity: quantity } })
                        }
                      }}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {line.packages && line.packageLabel
                      ? `Buy ${buyPackages(line.packages, line.packageLabel)} (${formatQty(line.billedQuantity)} ${line.unit} billed)`
                      : `Billed ${formatQty(line.billedQuantity)} ${line.unit}`}
                    <br />
                    {formatUnitPrice(line.unitPrice)} / {line.unit}
                  </p>
                </div>
                {line.alternatives.length > 1 ? (
                  <label className="mt-3 grid gap-1 text-xs text-muted-foreground">
                    Swap material or tier
                    <select
                      className="h-9 rounded-lg border border-input bg-card px-2 text-sm text-foreground"
                      value={`${line.materialId}@${line.tier}`}
                      onChange={(event) => {
                        const choice = parseChoice(event.target.value)
                        if (!choice) return
                        dispatch({ type: "editLine", id: line.id, edit: { materialId: choice.materialId, tier: choice.tier, orderQuantity: undefined, unitPrice: undefined, name: undefined } })
                      }}
                    >
                      {line.alternatives.map((alt) => (
                        <option key={alt.key} value={alt.key}>
                          {alt.name} · {tierLabel[alt.tier]} · {formatUnitPrice(alt.unitPrice)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
                {line.source === "recipe" ? (
                  <Button type="button" variant="ghost" className="mt-2" onClick={() => dispatch({ type: "editLine", id: line.id, edit: { removed: true } })}>
                    Remove line
                  </Button>
                ) : (
                  <Button type="button" variant="ghost" className="mt-2" aria-label="Remove custom line" onClick={() => dispatch({ type: "removeCustom", id: line.id })}>
                    Remove line
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
      <CustomEditor input={input} dispatch={dispatch} />
      <Disclaimer compact />
    </div>
  )
}

function CustomEditor({
  input,
  dispatch,
}: {
  input: EstimateInput
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
}) {
  return (
    <div className="rounded-xl border border-dashed border-border p-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg">Custom lines</h3>
        <Button type="button" variant="secondary" onClick={() => dispatch({ type: "addCustom" })}>
          Add line
        </Button>
      </div>
      <div className="mt-3 grid gap-3">
        {input.customLines.map((line) => (
          <div key={line.id} className="grid gap-2 sm:grid-cols-5">
            <Input className="sm:col-span-2" aria-label="Custom item name" value={line.name} onChange={(event) => dispatch({ type: "updateCustom", id: line.id, patch: { name: event.target.value } })} />
            <Input aria-label="Quantity" inputMode="decimal" value={line.quantity} onChange={(event) => dispatch({ type: "updateCustom", id: line.id, patch: { quantity: Number(event.target.value) } })} />
            <Input aria-label="Unit" value={line.unit} onChange={(event) => dispatch({ type: "updateCustom", id: line.id, patch: { unit: event.target.value } })} />
            <Input aria-label="Unit price" inputMode="decimal" value={line.unitPrice} onChange={(event) => dispatch({ type: "updateCustom", id: line.id, patch: { unitPrice: Number(event.target.value) } })} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Preview({
  input,
  dispatch,
}: {
  input: EstimateInput
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
}) {
  return (
    <div className="grid gap-4">
      <RoomPreview input={input} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Swatches title="Floor" options={floorFinishes} value={input.finishes.floor} onChange={(floor) => dispatch({ type: "patch", patch: { finishes: { ...input.finishes, floor } } })} />
        <Swatches title="Walls" options={wallFinishes} value={input.finishes.wall} onChange={(wall) => dispatch({ type: "patch", patch: { finishes: { ...input.finishes, wall } } })} />
        {input.projectType === "kitchen" || input.projectType === "bathroom" ? (
          <>
            <Swatches title="Cabinets" options={cabinetFinishes} value={input.finishes.cabinet} onChange={(cabinet) => dispatch({ type: "patch", patch: { finishes: { ...input.finishes, cabinet } } })} />
            <Swatches title="Counter" options={counterFinishes} value={input.finishes.counter} onChange={(counter) => dispatch({ type: "patch", patch: { finishes: { ...input.finishes, counter } } })} />
          </>
        ) : null}
        {input.projectType === "roofing" ? (
          <Swatches title="Roof" options={roofFinishes} value={input.finishes.roof} onChange={(roof) => dispatch({ type: "patch", patch: { finishes: { ...input.finishes, roof } } })} />
        ) : null}
      </div>
      {floorFromFinish[input.finishes.floor] ? (
        <Button
          type="button"
          variant="secondary"
          onClick={() => dispatch({ type: "patch", patch: { floorMaterial: floorFromFinish[input.finishes.floor]! } })}
        >
          Use flooring
        </Button>
      ) : null}
    </div>
  )
}

function Swatches<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string
  options: { id: T; label: string; color: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{title}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`flex min-h-10 items-center gap-2 rounded-full border px-2 py-1 text-base ${value === option.id ? "border-primary bg-accent" : "border-border"}`}
          >
            <span className="size-4 rounded-full border border-border" style={{ background: option.color }} />
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Plan({
  input,
  area,
  dispatch,
  timeline,
}: {
  input: EstimateInput
  area: number
  dispatch: Dispatch<Parameters<typeof workspaceReducer>[1]>
  timeline: { label: string; detail: string }
}) {
  const plan = planFor(input.projectType)
  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-2xl">Plan</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6">
          <span className="font-medium">{timeline.label}.</span> {timeline.detail} Checked steps stay with this draft and are for you; the public page prints the full checklist either way.
        </p>
      </div>
      <section>
        <h3 className="text-lg">Order of work</h3>
        <ul className="mt-2 grid gap-2">
          {plan.steps.map((step, index) => (
            <li key={step.id}>
              <label className="flex gap-3 rounded-lg border border-border bg-card px-3 py-2">
                <Checkbox
                  checked={input.checkedSteps.includes(step.id)}
                  onCheckedChange={(checked) => dispatch({ type: "toggleStep", id: step.id, checked })}
                />
                <span>
                  <span className="text-sm font-medium">{index + 1}. {step.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted-foreground">{step.detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <div>
          <h3 className="text-lg">Permits to check</h3>
          <ul className="mt-2 grid gap-2 text-sm leading-6">
            {plan.permits.map((item) => (
              <li key={item.id}>
                <span className="font-medium">{item.title}. </span>
                {item.detail}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-lg">Tools on the truck</h3>
          <p className="mt-2 text-sm leading-6">{plan.tools.join(", ")}.</p>
          <h3 className="mt-4 text-lg">Watchouts</h3>
          <ul className="mt-2 list-disc pl-5 text-sm leading-6">
            {plan.watchouts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Area used for the timeline: {formatQty(area)} sq ft.</p>
        </div>
      </section>
    </div>
  )
}
