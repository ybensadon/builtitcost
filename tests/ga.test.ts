import { describe, expect, it } from "vitest"
import { DEFAULT_GA_MEASUREMENT_ID, gaMeasurementId } from "@/lib/ga"

describe("gaMeasurementId", () => {
  it("defaults to the live stream in production when the env var is unset", () => {
    expect(gaMeasurementId({ NODE_ENV: "production" })).toBe(DEFAULT_GA_MEASUREMENT_ID)
  })

  it("stays off in development and test when the env var is unset", () => {
    expect(gaMeasurementId({ NODE_ENV: "development" })).toBeNull()
    expect(gaMeasurementId({ NODE_ENV: "test" })).toBeNull()
    expect(gaMeasurementId({})).toBeNull()
  })

  it("uses a valid override in any environment", () => {
    expect(gaMeasurementId({ NODE_ENV: "development", GA_MEASUREMENT_ID: "G-TEST12345" })).toBe(
      "G-TEST12345",
    )
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "  G-TEST12345  " })).toBe(
      "G-TEST12345",
    )
  })

  it("ignores values that are not a G- measurement ID", () => {
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "not-a-measurement-id" })).toBeNull()
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "UA-123" })).toBeNull()
  })

  it("can be turned off in production", () => {
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "off" })).toBeNull()
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "false" })).toBeNull()
    expect(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "0" })).toBeNull()
  })
})
