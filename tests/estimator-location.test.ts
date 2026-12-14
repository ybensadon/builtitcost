import { describe, expect, it } from "vitest"
import wageData from "@/data/location/oews-trade-wages-2025.json"
import zipData from "@/data/location/zip-cbsa-state.json"
import { laborFactor, listStates, lookupZip, normalizeZip, resolveLocation, searchCities } from "@/lib/estimator/location"
import type { TradeKey } from "@/data/estimator/per-unit-ranges"

type Wages = Record<TradeKey, number | null>
const metros = wageData.metros as Record<string, { title: string; wages: Wages }>
const states = wageData.states as Record<string, { name: string; wages: Wages }>
const national = wageData.national as Wages

function firstZipIn(cbsaCode: string): string {
  const index = (zipData.cbsas as [string, string, string][]).findIndex((row) => row[0] === cbsaCode)
  const at = (zipData.cbsa as number[]).indexOf(index)
  return zipData.zips.slice(at * 5, at * 5 + 5)
}

describe("location data files", () => {
  it("are well formed and sorted", () => {
    const count = zipData.zips.length / 5
    expect(Number.isInteger(count)).toBe(true)
    expect(count).toBeGreaterThan(33000)
    expect(zipData.cbsa.length).toBe(count)
    expect(zipData.state.length).toBe(count)
    for (let i = 1; i < count; i++) expect(zipData.zips.slice(i * 5 - 5, i * 5) < zipData.zips.slice(i * 5, i * 5 + 5)).toBe(true)
    expect(listStates()).toHaveLength(51)
    expect(Object.keys(states)).toHaveLength(51)
    expect(wageData.reference).toBe("May 2025")
  })

  it("loads the same national carpenter median as the kitchen labor index (BLS OEWS May 2025)", async () => {
    const { NATIONAL_WAGES } = await import("@/data/bls-oews-kitchen-labor-index-2025")
    expect(national.carpenters).toBe(NATIONAL_WAGES.carpenters)
    expect(national.tileSetters).toBe(NATIONAL_WAGES.tileSetters)
  })
})

describe("normalizeZip", () => {
  it("keeps leading zeros and trims ZIP+4", () => {
    expect(normalizeZip("02134")).toBe("02134")
    expect(normalizeZip(" 02134 ")).toBe("02134")
    expect(normalizeZip("02134-1234")).toBe("02134")
    expect(normalizeZip("021341234")).toBe("02134")
  })
  it("rejects anything that is not 5 digits", () => {
    for (const bad of ["2134", "abcde", "123456", "", "12 345"]) expect(normalizeZip(bad)).toBeNull()
  })
})

describe("ZIP lookup", () => {
  it("maps ZIPs to their metro and state", () => {
    expect(lookupZip("49503")).toEqual({ state: "MI", cbsa: { code: "24340", title: "Grand Rapids-Wyoming-Kentwood, MI", type: "metro" } })
    expect(lookupZip("63101")?.cbsa?.title).toBe("St. Louis, MO-IL")
    expect(lookupZip("75214")?.cbsa?.code).toBe("19100")
    expect(lookupZip("02134")).toMatchObject({ state: "MA", cbsa: { type: "metro" } })
  })
  it("maps Connecticut ZIPs through planning regions", () => {
    expect(lookupZip("06103")?.cbsa?.title).toBe("Hartford-West Hartford-East Hartford, CT")
  })
  it("returns a state with no CBSA for a ZIP outside any metro or micro area", () => {
    const hit = lookupZip("59301")
    expect(hit?.state).toBe("MT")
    expect(hit?.cbsa).toBeNull()
  })
  it("returns null for a ZIP not in the file", () => {
    expect(lookupZip("99999")).toBeNull()
    expect(resolveLocation({ zip: "99999" }).status).toBe("not_found")
  })
})

describe("location fallback chain", () => {
  it("uses the ZIP first, then the city, then the state", () => {
    expect(resolveLocation({ zip: "49503", state: "TX" }).state?.abbr).toBe("MI")
    const city = resolveLocation({ zip: "99999", city: "St. Louis, MO" })
    expect(city.status).toBe("city")
    expect(city.cbsa?.code).toBe("41180")
    expect(city.note).toContain("99999")
    expect(resolveLocation({ state: "tx" })).toMatchObject({ status: "state", state: { abbr: "TX", name: "Texas" } })
    expect(resolveLocation({}).status).toBe("none")
  })
  it("finds cities for the typeahead", () => {
    expect(searchCities("grand rap").map((row) => row.label)).toContain("Grand Rapids, MI")
    expect(searchCities("plano, tx")[0]).toMatchObject({ city: "Plano", state: "TX" })
  })
})

describe("BLS labor factor", () => {
  it("uses the metro median over the national median", () => {
    const gr = metros["24340"].wages.roofers!
    const factor = laborFactor("roofers", resolveLocation({ zip: "49503" }))
    expect(factor.level).toBe("metro")
    expect(factor.factor).toBe(Math.round((gr / national.roofers!) * 1000) / 1000)
    expect(factor.areaWage).toBe(gr)
  })

  it("falls back to the state when BLS suppresses the trade in the metro", () => {
    const cbsas = new Set((zipData.cbsas as [string, string, string][]).filter((row) => row[2] === "metro").map((row) => row[0]))
    const [code] = Object.entries(metros).find(([area, metro]) => cbsas.has(area) && metro.wages.roofers == null && /, [A-Z]{2}$/.test(metro.title))!
    const location = resolveLocation({ zip: firstZipIn(code) })
    const factor = laborFactor("roofers", location)
    const stateWage = states[location.state!.abbr].wages.roofers
    if (stateWage) {
      expect(factor.level).toBe("state")
      expect(factor.fallbackReason).toMatch(/does not publish/)
    } else {
      expect(factor.level).toBe("national")
    }
  })

  it("goes to the state for micropolitan and non-CBSA ZIPs", () => {
    expect(laborFactor("painters", resolveLocation({ zip: "83001" }))).toMatchObject({ level: "state", areaName: "Wyoming" })
    expect(laborFactor("painters", resolveLocation({ zip: "59301" }))).toMatchObject({ level: "state", areaName: "Montana" })
  })

  it("falls back to national when the state does not publish the trade either", () => {
    const [abbr] = Object.entries(states).find(([, state]) => state.wages.floorLayers == null)!
    const factor = laborFactor("floorLayers", resolveLocation({ state: abbr }))
    expect(factor).toMatchObject({ level: "national", factor: 1 })
    expect(factor.fallbackReason).toMatch(/does not publish/)
  })

  it("is 1.00 with no location", () => {
    expect(laborFactor("roofers", resolveLocation(undefined))).toMatchObject({ level: "national", factor: 1, areaName: "United States" })
  })
})
