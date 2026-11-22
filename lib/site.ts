export const SITE_NAME = "BuildItCost"

export const DISCLAIMER =
  "Material prices are approximate U.S. averages for planning, not supplier or contractor quotes. Waste factors are typical allowances. Labor is a separate range and is not included in the material subtotal. Confirm code, structure, and permits with the local authority and licensed trades."

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/$/, "")
  return "http://localhost:4317"
}
