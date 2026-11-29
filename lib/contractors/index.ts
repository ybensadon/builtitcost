import { directoryListings } from "@/lib/contractors/directory"
import { googlePlacesListings } from "@/lib/contractors/google-places"
import { placeholderListings } from "@/lib/contractors/placeholder"
import { hasLocation, type ContractorQuery, type ContractorResult } from "@/lib/contractors/types"

export type ContractorMode = ContractorResult["mode"]

/** Google Places wins when its key is set. Otherwise a custom directory URL. Otherwise placeholders. */
export function contractorMode(): ContractorMode {
  if (process.env.GOOGLE_PLACES_API_KEY?.trim()) return "google-places"
  if (process.env.CONTRACTOR_DIRECTORY_API_URL?.trim() && process.env.CONTRACTOR_DIRECTORY_API_KEY?.trim()) {
    return "directory"
  }
  return "placeholder"
}

export async function getContractors(query: ContractorQuery): Promise<ContractorResult> {
  const mode = contractorMode()
  if (mode === "placeholder") {
    return { mode, configured: false, listings: placeholderListings(query) }
  }
  if (!hasLocation(query)) {
    return {
      mode,
      configured: true,
      listings: placeholderListings(query),
      error: "Add a ZIP or city on the estimate to search the directory. These slots are still placeholders.",
    }
  }
  try {
    const listings = mode === "google-places" ? await googlePlacesListings(query) : await directoryListings(query)
    if (listings.length === 0) {
      return {
        mode,
        configured: true,
        listings: [],
        error: "The directory returned no businesses for this trade and area. No substitute listings were added.",
      }
    }
    return { mode, configured: true, listings }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Directory request failed"
    return {
      mode,
      configured: true,
      listings: [],
      error: `${message}. Real listings were not replaced with invented businesses.`,
    }
  }
}
