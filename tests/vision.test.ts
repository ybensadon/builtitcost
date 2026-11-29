import { describe, expect, it } from "vitest"
import { createInput } from "@/lib/estimate"
import { applyAnalysis } from "@/lib/vision/apply"
import { sampleKitchenAnalysis, sampleUnscaledAnalysis } from "@/lib/vision/sample"
import { parseAnalysisJson } from "@/lib/vision/schema"
import { visionStatus } from "@/lib/vision/provider"

describe("photo analysis parsing", () => {
  it("accepts a JSON object wrapped in a fence", () => {
    const raw = "```json\n" + JSON.stringify(sampleKitchenAnalysis()) + "\n```"
    const parsed = parseAnalysisJson(raw)
    expect(parsed.projectType).toBe("kitchen")
    expect(parsed.dimensions.reliable).toBe(true)
    expect(parsed.openings).toHaveLength(2)
  })

  it("rejects a response that is not the analysis schema", () => {
    expect(() => parseAnalysisJson(JSON.stringify({ projectType: "castle" }))).toThrow()
  })
})

describe("photo analysis mapping", () => {
  it("prefills the project type, sketch, openings, and a material line when accepted", () => {
    const input = createInput("flooring", { useSketch: false, lengthFt: 16, widthFt: 18, heightFt: 8 })
    const analysis = sampleKitchenAnalysis()
    const next = applyAnalysis(input, analysis, {
      projectType: true,
      dimensions: true,
      openings: true,
      lineIds: ["cab-run"],
      projectTypeValue: "kitchen",
      lengthFt: 12,
      widthFt: 10,
      heightFt: 8,
    })
    expect(next.projectType).toBe("kitchen")
    expect(next.lengthFt).toBe(12)
    expect(next.widthFt).toBe(10)
    expect(next.useSketch).toBe(true)
    expect(next.sketch.rooms[0]).toMatchObject({ length: 12, width: 10 })
    expect(next.sketch.openings.map((opening) => opening.kind)).toEqual(["door", "window"])
    expect(next.customLines).toHaveLength(1)
    expect(next.customLines[0].quantity).toBe(14)
    expect(next.customLines[0].unitPrice).toBe(0)
  })

  it("does not invent dimensions when the model says scale is unreliable", () => {
    const input = createInput("painting", { useSketch: false, lengthFt: 12, widthFt: 15, heightFt: 8 })
    const next = applyAnalysis(input, sampleUnscaledAnalysis(), {
      projectType: true,
      dimensions: true,
      openings: true,
      lineIds: [],
      projectTypeValue: "bathroom",
      lengthFt: null,
      widthFt: null,
      heightFt: null,
    })
    expect(next.projectType).toBe("bathroom")
    expect(next.lengthFt).toBe(12)
    expect(next.widthFt).toBe(15)
    expect(next.sketch.openings).toEqual(input.sketch.openings)
  })

  it("uses dimensions the user typed when the model could not scale the photo", () => {
    const input = createInput("bathroom", { useSketch: false, lengthFt: 8, widthFt: 5 })
    const next = applyAnalysis(input, sampleUnscaledAnalysis(), {
      projectType: false,
      dimensions: true,
      openings: false,
      lineIds: [],
      projectTypeValue: null,
      lengthFt: 11,
      widthFt: 9,
      heightFt: 8,
    })
    expect(next.projectType).toBe("bathroom")
    expect(next.lengthFt).toBe(11)
    expect(next.widthFt).toBe(9)
    expect(next.sketch.rooms[0].length).toBe(11)
  })

  it("leaves the project unchanged when nothing is accepted", () => {
    const input = createInput("deck", { useSketch: false, lengthFt: 16, widthFt: 12 })
    const next = applyAnalysis(input, sampleKitchenAnalysis(), {
      projectType: false,
      dimensions: false,
      openings: false,
      lineIds: [],
      projectTypeValue: null,
      lengthFt: 12,
      widthFt: 10,
      heightFt: 8,
    })
    expect(next.projectType).toBe("deck")
    expect(next.lengthFt).toBe(16)
    expect(next.customLines).toHaveLength(0)
  })
})

describe("vision provider selection", () => {
  it("is unconfigured when no API key is set", () => {
    const previous = {
      provider: process.env.AI_VISION_PROVIDER,
      openai: process.env.OPENAI_API_KEY,
      anthropic: process.env.ANTHROPIC_API_KEY,
    }
    delete process.env.AI_VISION_PROVIDER
    delete process.env.OPENAI_API_KEY
    delete process.env.ANTHROPIC_API_KEY
    try {
      expect(visionStatus()).toEqual({ configured: false, provider: null })
    } finally {
      if (previous.provider) process.env.AI_VISION_PROVIDER = previous.provider
      if (previous.openai) process.env.OPENAI_API_KEY = previous.openai
      if (previous.anthropic) process.env.ANTHROPIC_API_KEY = previous.anthropic
    }
  })
})
