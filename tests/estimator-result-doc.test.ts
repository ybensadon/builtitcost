import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { estimate } from "@/lib/estimator/engine"

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.length ? [shape(value[0])] : []
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, shape(v)]))
  }
  return typeof value
}

describe("docs/estimator/result-object.md", () => {
  it("shows an example with the same shape the engine returns", () => {
    const doc = fs.readFileSync(path.resolve(__dirname, "..", "docs", "estimator", "result-object.md"), "utf8")
    const json = doc.match(/\x60\x60\x60json\n([\s\S]*?)\n\x60\x60\x60/)?.[1]
    expect(json).toBeTruthy()
    const example = JSON.parse(json!)
    const actual = estimate({ job: "roofing", size: 1675, location: { zip: "49503" } })
    expect(shape(example)).toEqual(shape(actual))
    expect(example).toEqual(JSON.parse(JSON.stringify(actual)))
  })
})
