import type { ProjectType } from "@/lib/types"

export interface ContractorQuery {
  projectType: ProjectType
  zip: string
  city: string
  state: string
}

export interface ContractorListing {
  id: string
  /** Display name from a directory, or a slot label when this is a placeholder. */
  name: string
  trade: string
  areaLabel: string
  rating: number | null
  reviewCount: number | null
  phone: string | null
  website: string | null
  /** "placeholder" listings are not businesses. */
  source: "placeholder" | "google-places" | "directory"
  placeholder: boolean
  note: string
}

export interface ContractorResult {
  mode: "placeholder" | "google-places" | "directory"
  /** True when a live directory key is configured. */
  configured: boolean
  listings: ContractorListing[]
  error?: string
}

export const TRADE_QUERY: Record<ProjectType, string> = {
  kitchen: "kitchen remodeling contractor",
  bathroom: "bathroom remodeling contractor",
  flooring: "flooring contractor",
  painting: "interior painting contractor",
  drywall: "drywall contractor",
  deck: "deck builder",
  roofing: "roofing contractor",
  basement: "basement finishing contractor",
  fence: "fence contractor",
  concrete: "concrete contractor",
  patio: "paver patio contractor",
  counters: "countertop installer",
  cabinets: "cabinet refacing contractor",
  backsplash: "tile contractor",
  vanity: "bathroom remodeling contractor",
  decking: "deck builder",
  gutters: "gutter installer",
  siding: "siding contractor",
  windows: "window replacement contractor",
  driveway: "driveway contractor",
  retaining: "retaining wall contractor",
  shed: "shed builder",
  closet: "closet organizer",
  laundry: "bathroom remodeling contractor",
  office: "interior painting contractor",
  addition: "home addition contractor",
}

export function areaLabel(query: ContractorQuery): string {
  const cityState = [query.city.trim(), query.state.trim()].filter(Boolean).join(", ")
  if (cityState && query.zip.trim()) return `${cityState} ${query.zip.trim()}`
  if (cityState) return cityState
  if (query.zip.trim()) return `ZIP ${query.zip.trim()}`
  return "No city or ZIP was saved with this estimate"
}

export function hasLocation(query: ContractorQuery): boolean {
  return Boolean(query.zip.trim() || query.city.trim())
}
