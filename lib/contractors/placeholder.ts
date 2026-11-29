import { TRADE_QUERY, areaLabel, type ContractorListing, type ContractorQuery } from "@/lib/contractors/types"

/** Clearly labeled slots. These are not businesses. */
export function placeholderListings(query: ContractorQuery): ContractorListing[] {
  const trade = TRADE_QUERY[query.projectType]
  const area = areaLabel(query)
  return [1, 2, 3].map((slot) => ({
    id: `placeholder-${query.projectType}-${slot}`,
    name: `Listing slot ${slot}`,
    trade,
    areaLabel: area,
    rating: null,
    reviewCount: null,
    phone: null,
    website: null,
    source: "placeholder",
    placeholder: true,
    note: "Placeholder only. This is not a real contractor or business.",
  }))
}
