"use client"

import { useState } from "react"
import {
  CVV_REGIONS,
  CVV_SOURCE,
  cvvFigure,
  cvvProjects,
  cvvRegionFigure,
  cvvRegionUrl,
  type CvvRegionId,
} from "@/data/cost-vs-value-2025"
import { formatMoney } from "@/lib/format"
import { formatRoiPercent } from "@/lib/remodel-roi"

export function RoiBrowser() {
  const [regionId, setRegionId] = useState<CvvRegionId>("pacific")
  const region = CVV_REGIONS.find((item) => item.id === regionId) ?? CVV_REGIONS[0]
  const ranked = [...cvvProjects].sort((a, b) => b.national[2] - a.national[2])

  return (
    <div className="grid min-w-0 gap-4">
      <label className="grid max-w-md gap-1 text-base">
        <span className="font-medium">Report region to compare with national</span>
        <select
          className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
          value={region.id}
          onChange={(event) => setRegionId(event.target.value as CvvRegionId)}
        >
          {CVV_REGIONS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm leading-6 text-muted-foreground">
        <a className="underline underline-offset-4" href={cvvRegionUrl(region.id)} rel="noopener noreferrer">
          {region.label} table, {CVV_SOURCE.publicationYear}
        </a>
        . Retrieved {CVV_SOURCE.retrieved}.
      </p>
      <ol className="grid min-w-0 gap-3">
        {ranked.map((project, index) => {
          const national = cvvFigure(project.national)
          const local = cvvRegionFigure(project, region.id)
          return (
            <li key={project.id} className="min-w-0 rounded-2xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">{index + 1}</p>
              <h3 className="text-xl leading-tight">{project.name}</h3>
              <dl className="mt-3 grid gap-3 text-base leading-6 sm:grid-cols-2">
                <div>
                  <dt className="font-medium">National, {formatRoiPercent(national.costRecoupedPercent)} recouped</dt>
                  <dd>Job cost {formatMoney(national.jobCost)}</dd>
                  <dd>Resale value {formatMoney(national.resaleValue)}</dd>
                </div>
                <div>
                  <dt className="font-medium">{region.label}, {formatRoiPercent(local.costRecoupedPercent)} recouped</dt>
                  <dd>Job cost {formatMoney(local.jobCost)}</dd>
                  <dd>Resale value {formatMoney(local.resaleValue)}</dd>
                </div>
              </dl>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
