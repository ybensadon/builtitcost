import { TRADE_QUERY, areaLabel, hasLocation, type ContractorListing, type ContractorQuery } from "@/lib/contractors/types"

interface DirectoryPayload {
  contractors?: {
    id?: string
    name?: string
    trade?: string
    areaLabel?: string
    rating?: number | null
    reviewCount?: number | null
    phone?: string | null
    website?: string | null
  }[]
}

/**
 * Optional HTTP directory.
 * GET {CONTRACTOR_DIRECTORY_API_URL}?projectType=&zip=&city=&state=
 * Authorization: Bearer {CONTRACTOR_DIRECTORY_API_KEY}
 * Body: { "contractors": [{ "id", "name", "trade", "areaLabel", "rating", "reviewCount", "phone", "website" }] }
 */
export async function directoryListings(query: ContractorQuery): Promise<ContractorListing[]> {
  const url = process.env.CONTRACTOR_DIRECTORY_API_URL?.trim()
  const key = process.env.CONTRACTOR_DIRECTORY_API_KEY?.trim()
  if (!url || !key) throw new Error("Contractor directory is not configured")
  if (!hasLocation(query)) return []

  const endpoint = new URL(url)
  endpoint.searchParams.set("projectType", query.projectType)
  endpoint.searchParams.set("zip", query.zip)
  endpoint.searchParams.set("city", query.city)
  endpoint.searchParams.set("state", query.state)
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
  })
  if (!response.ok) throw new Error(`Directory request failed (${response.status})`)
  const body = (await response.json()) as DirectoryPayload
  if (!Array.isArray(body.contractors)) throw new Error("Directory response did not include contractors")
  return body.contractors
    .filter((item) => item.id && item.name)
    .slice(0, 5)
    .map((item) => ({
      id: item.id as string,
      name: item.name as string,
      trade: item.trade || TRADE_QUERY[query.projectType],
      areaLabel: item.areaLabel || areaLabel(query),
      rating: typeof item.rating === "number" ? item.rating : null,
      reviewCount: typeof item.reviewCount === "number" ? item.reviewCount : null,
      phone: item.phone ?? null,
      website: item.website ?? null,
      source: "directory" as const,
      placeholder: false,
      note: "Listed from the configured contractor directory.",
    }))
}
