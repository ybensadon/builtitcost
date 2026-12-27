"use client"

import { projectList, tierLabel } from "@/data/projects"
import { regions } from "@/lib/regions"
import { nationalPlace, planningPlaces, sizeProfile, type PlanningPlace } from "@/lib/planning"
import type { ProjectType, Tier } from "@/lib/types"

const fieldClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function PlanningFields({
  type,
  onType,
  sizeText,
  onSize,
  placeId,
  onPlace,
  tier,
  onTier,
}: {
  type: ProjectType
  onType: (type: ProjectType) => void
  sizeText: string
  onSize: (value: string) => void
  placeId: string
  onPlace: (id: string) => void
  tier: Tier
  onTier: (tier: Tier) => void
}) {
  const profile = sizeProfile(type)
  const places = planningPlaces()
  const grouped = regions.filter((region) => region.id !== "national")

  return (
    <div className="grid min-w-0 gap-3">
      <label className="grid min-w-0 gap-1.5 text-sm">
        <span className="font-medium">Project type</span>
        <select
          className={fieldClass}
          value={type}
          onChange={(event) => {
            const next = projectList.find((project) => project.type === event.target.value)
            if (next) onType(next.type)
          }}
        >
          {projectList.map((project) => (
            <option key={project.type} value={project.type}>
              {project.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1.5 text-sm">
          <span className="font-medium">Size ({profile.unit})</span>
          <input
            className={fieldClass}
            inputMode="decimal"
            value={sizeText}
            onChange={(event) => onSize(event.target.value)}
          />
          <span className="text-xs leading-5 text-muted-foreground">{/^typical\b/i.test(profile.hint) ? profile.hint : `Typical: ${profile.hint}`}</span>
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm">
          <span className="font-medium">Finish tier</span>
          <select className={fieldClass} value={tier} onChange={(event) => onTier(event.target.value as Tier)}>
            {(Object.keys(tierLabel) as Tier[]).map((item) => (
              <option key={item} value={item}>
                {tierLabel[item]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid min-w-0 gap-1.5 text-sm">
        <span className="font-medium">City</span>
        <select className={fieldClass} value={placeId} onChange={(event) => onPlace(event.target.value)}>
          <option value={nationalPlace().id}>National average (1×)</option>
          {grouped.map((region) => {
            const cities = places.filter((place) => place.regionId === region.id)
            if (cities.length === 0) return null
            return (
              <optgroup key={region.id} label={`${region.label} (${region.multiplier}×)`}>
                {cities.map((place: PlanningPlace) => (
                  <option key={place.id} value={place.id}>
                    {place.label}
                  </option>
                ))}
              </optgroup>
            )
          })}
        </select>
        <span className="text-xs leading-5 text-muted-foreground">
          Cities are the ones already used on published estimates. The multiplier is the region saved with that city.
        </span>
      </label>
    </div>
  )
}
