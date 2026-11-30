/**
 * Recovery rates from the "Top Cost Recovery" chart in the 2025 Remodeling
 * Impact Report (National Association of REALTORS® Research Group, with cost
 * estimates from the National Association of the Remodeling Industry), April 2025.
 * Retrieved November 30, 2026.
 *
 * https://www.nar.realtor/sites/default/files/2025-04/2025-remodeling-impact-report_04-09-2025.pdf
 *
 * The chart publishes a recovered-cost percent. Paired job-cost and resale
 * dollar amounts were not transcribed from that PDF, so they are not shown.
 */

export const NAR_SOURCE = {
  name: "National Association of REALTORS®, 2025 Remodeling Impact Report",
  publicationYear: 2025,
  published: "April 2025",
  url: "https://www.nar.realtor/sites/default/files/2025-04/2025-remodeling-impact-report_04-09-2025.pdf",
  retrieved: "November 30, 2026",
} as const

export interface NarRecovery {
  id: string
  label: string
  /** Percent of project cost recovered, as printed on the chart. */
  costRecoveredPercent: number
}

export const narRecovery: readonly NarRecovery[] = [
  { id: "steel-door", label: "New steel front door", costRecoveredPercent: 100 },
  { id: "closet", label: "Closet renovation", costRecoveredPercent: 83 },
  { id: "fiberglass-door", label: "New fiberglass front door", costRecoveredPercent: 80 },
  { id: "vinyl-windows", label: "New vinyl windows", costRecoveredPercent: 74 },
  { id: "wood-windows", label: "New wood windows", costRecoveredPercent: 71 },
  { id: "basement", label: "Basement conversion to living area", costRecoveredPercent: 71 },
  { id: "attic", label: "Attic conversion to living area", costRecoveredPercent: 67 },
  { id: "kitchen-complete", label: "Complete kitchen renovation", costRecoveredPercent: 60 },
  { id: "kitchen-minor", label: "Minor kitchen upgrade", costRecoveredPercent: 60 },
  { id: "bath-addition", label: "Bathroom addition", costRecoveredPercent: 56 },
  { id: "primary-suite", label: "New primary suite", costRecoveredPercent: 54 },
  { id: "bathroom", label: "Bathroom renovation", costRecoveredPercent: 50 },
]

export function narById(id: string): NarRecovery {
  const item = narRecovery.find((row) => row.id === id)
  if (!item) throw new Error(`Unknown NAR project ${id}`)
  return item
}
