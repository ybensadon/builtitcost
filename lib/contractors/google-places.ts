import { TRADE_QUERY, areaLabel, hasLocation, type ContractorListing, type ContractorQuery } from "@/lib/contractors/types"

interface PlacesResponse {
  places?: {
    id?: string
    displayName?: { text?: string }
    formattedAddress?: string
    rating?: number
    userRatingCount?: number
    nationalPhoneNumber?: string
    websiteUri?: string
  }[]
}

/**
 * Google Places API (New) Text Search.
 * https://developers.google.com/maps/documentation/places/web-service/text-search
 * Enabled only when GOOGLE_PLACES_API_KEY is set.
 */
export async function googlePlacesListings(query: ContractorQuery): Promise<ContractorListing[]> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim()
  if (!key) throw new Error("GOOGLE_PLACES_API_KEY is not set")
  if (!hasLocation(query)) return []

  const textQuery = `${TRADE_QUERY[query.projectType]} in ${areaLabel(query)}`
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.nationalPhoneNumber,places.websiteUri",
    },
    body: JSON.stringify({ textQuery, pageSize: 3 }),
  })
  if (!response.ok) {
    throw new Error(`Places search failed (${response.status})`)
  }
  const body = (await response.json()) as PlacesResponse
  return (body.places ?? [])
    .filter((place) => place.displayName?.text && place.id)
    .slice(0, 3)
    .map((place) => ({
      id: place.id as string,
      name: place.displayName?.text as string,
      trade: TRADE_QUERY[query.projectType],
      areaLabel: place.formattedAddress || areaLabel(query),
      rating: typeof place.rating === "number" ? place.rating : null,
      reviewCount: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
      phone: place.nationalPhoneNumber ?? null,
      website: place.websiteUri ?? null,
      source: "google-places" as const,
      placeholder: false,
      note: "Listed from Google Places for this project type and area.",
    }))
}
