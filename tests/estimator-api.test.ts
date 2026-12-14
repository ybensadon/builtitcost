import { describe, expect, it } from "vitest"
import { GET, POST } from "@/app/api/estimate/route"
import { inputFromQuery } from "@/lib/estimator/query"

const get = (query: string) => GET(new Request("https://builditcost.com/api/estimate?" + query))

describe("/api/estimate", () => {
  it("returns an estimate for query parameters", async () => {
    const response = await get("job=roofing&size=1675&zip=49503")
    expect(response.status).toBe(200)
    expect(response.headers.get("x-robots-tag")).toBe("noindex")
    const body = await response.json()
    expect(body).toMatchObject({ version: 1, job: "roofing", basis: { level: "metro" } })
  })

  it("parses painting rooms and room sizes", () => {
    expect(inputFromQuery(new URLSearchParams("job=painting&rooms=bedroom:2,living-room:1&highCeilings=1"))).toMatchObject({
      mode: "rooms",
      rooms: { bedroom: 2, "living-room": 1 },
      highCeilings: true,
    })
    expect(inputFromQuery(new URLSearchParams("job=painting&mode=room-size&roomSizes=144,192&scope=walls"))).toMatchObject({
      mode: "room-size",
      roomSizes: [144, 192],
      scope: "walls",
    })
  })

  it("answers 400 with the field for bad input", async () => {
    const response = await get("job=roofing&size=5")
    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ field: "size" })
    expect((await get("job=deck&size=100")).status).toBe(400)
  })

  it("serves the catalog, states and the city typeahead", async () => {
    expect((await (await get("job=flooring&catalog=1")).json()).options).toHaveLength(14)
    expect((await (await get("states=1")).json()).states).toHaveLength(51)
    expect((await (await get("cities=grand%20rap")).json()).cities[0].label).toBe("Grand Rapids, MI")
  })

  it("accepts a JSON body", async () => {
    const response = await POST(
      new Request("https://builditcost.com/api/estimate", {
        method: "POST",
        body: JSON.stringify({ job: "flooring", size: 300, option: "carpet", location: { state: "TX" } }),
      }),
    )
    expect(response.status).toBe(200)
    expect((await response.json()).basis.level).toBe("state")
  })
})
