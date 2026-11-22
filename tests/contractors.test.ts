import { describe, expect, it } from "vitest"
import { contractorMode } from "@/lib/contractors"
import { placeholderListings } from "@/lib/contractors/placeholder"
import { createInput } from "@/lib/estimate"

describe("contractor listings", () => {
  it("uses labeled placeholders when no directory key is configured", () => {
    const places = process.env.GOOGLE_PLACES_API_KEY
    const url = process.env.CONTRACTOR_DIRECTORY_API_URL
    const key = process.env.CONTRACTOR_DIRECTORY_API_KEY
    delete process.env.GOOGLE_PLACES_API_KEY
    delete process.env.CONTRACTOR_DIRECTORY_API_URL
    delete process.env.CONTRACTOR_DIRECTORY_API_KEY
    try {
      expect(contractorMode()).toBe("placeholder")
    } finally {
      if (places) process.env.GOOGLE_PLACES_API_KEY = places
      if (url) process.env.CONTRACTOR_DIRECTORY_API_URL = url
      if (key) process.env.CONTRACTOR_DIRECTORY_API_KEY = key
    }
    const listings = placeholderListings({
      projectType: "kitchen",
      zip: "78704",
      city: "Austin",
      state: "TX",
    })
    expect(listings).toHaveLength(3)
    for (const listing of listings) {
      expect(listing.placeholder).toBe(true)
      expect(listing.source).toBe("placeholder")
      expect(listing.name).toMatch(/^Listing slot \d$/)
      expect(listing.note.toLowerCase()).toContain("not a real contractor")
      expect(listing.areaLabel).toContain("Austin")
      expect(listing.areaLabel).toContain("78704")
      expect(listing.trade).toContain("kitchen")
    }
  })

  it("does not invent a city when the estimate has none", () => {
    const input = createInput("deck", { useSketch: false, city: "", state: "", zip: "" })
    const listings = placeholderListings({
      projectType: input.projectType,
      zip: input.zip,
      city: input.city,
      state: input.state,
    })
    expect(listings[0].areaLabel).toMatch(/No city or ZIP/i)
    expect(listings[0].placeholder).toBe(true)
  })
})
