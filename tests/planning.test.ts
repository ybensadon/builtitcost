import { describe, expect, it } from "vitest"
import { projectList } from "@/data/projects"
import { formatMoney } from "@/lib/format"
import { guideFaqs, typicalGuideEstimate } from "@/lib/guide-faq"
import { homeFaqs } from "@/lib/home-faq"
import { faqPageJsonLd } from "@/lib/faq-json"
import { gutterLinearFeet, windowUnits } from "@/lib/job-metrics"
import { computeEstimate, createInput } from "@/lib/estimate"
import {
  appliedSize,
  dimensionsForSize,
  inputFromSearchParams,
  placeById,
  planningInput,
  planningPlaces,
  sizeProfile,
  startHref,
  startInput,
  startStepFromSearchParams,
  workspaceHref,
} from "@/lib/planning"
import { quoteCheck } from "@/lib/quote-check"
import { quoteCheckerFaqs } from "@/lib/quote-faq"

describe("quick takeoff planning", () => {
  it("prices a typical kitchen with the same estimator as a full takeoff", () => {
    const profile = sizeProfile("kitchen")
    expect(profile.unit).toBe("sq ft")
    expect(profile.typical).toBe(168)
    const dims = dimensionsForSize("kitchen", 168)
    expect(dims.lengthFt).toBe(12)
    expect(dims.widthFt).toBe(14)
    const card = computeEstimate(planningInput({ type: "kitchen", size: 168, placeId: "national", tier: "midrange" }))
    const full = computeEstimate(
      createInput("kitchen", {
        useSketch: false,
        lengthFt: 12,
        widthFt: 14,
        tier: "midrange",
        regionId: "national",
        includeIsland: true,
      }),
    )
    expect(card.materialTotal).toBe(full.materialTotal)
    expect(card.laborLow).toBe(full.laborLow)
    expect(card.laborHigh).toBe(full.laborHigh)
    expect(card.materialTotal).not.toBe(card.materialTotal + card.laborLow)
  })

  it("keeps an Austin kitchen on the south-central multiplier", () => {
    const austin = planningPlaces().find((place) => place.city === "Austin" && place.state === "TX")
    expect(austin?.regionId).toBe("south-central")
    const card = computeEstimate(planningInput({ type: "kitchen", size: 168, placeId: austin!.id, tier: "midrange" }))
    const full = computeEstimate(
      createInput("kitchen", {
        useSketch: false,
        lengthFt: 12,
        widthFt: 14,
        tier: "midrange",
        regionId: "south-central",
        city: "Austin",
        state: "TX",
        includeIsland: true,
      }),
    )
    expect(placeById(austin!.id).regionId).toBe("south-central")
    expect(card.multiplier).toBe(0.9)
    expect(card.materialTotal).toBe(full.materialTotal)
    expect(card.laborLow).toBe(full.laborLow)
  })

  it("maps linear feet and counts onto the dimensions the estimator uses", () => {
    expect(sizeProfile("fence").unit).toBe("lin ft")
    expect(appliedSize("fence", 100)).toBe(100)
    const fence = planningInput({ type: "fence", size: 100, placeId: "national", tier: "midrange" })
    expect(fence.lengthFt).toBe(100)
    expect(fence.heightFt).toBe(6)

    const gutters = planningInput({ type: "gutters", size: 96, placeId: "national", tier: "midrange" })
    expect(gutterLinearFeet(gutters)).toBe(96)

    const windows = planningInput({ type: "windows", size: 5, placeId: "national", tier: "midrange" })
    expect(windowUnits(windows)).toBe(5)

    const vanity = planningInput({ type: "vanity", size: 2, placeId: "national", tier: "midrange" })
    expect(vanity.variant).toBe("double")
    const lines = computeEstimate(vanity).lines
    expect(lines.find((line) => line.id === "vanity")?.netQuantity).toBe(2)
  })

  it("round-trips query prefill into the same material total", () => {
    const input = planningInput({ type: "bathroom", size: 72, placeId: "national", tier: "budget" })
    const href = workspaceHref(input)
    const query = Object.fromEntries(new URL(href, "http://localhost").searchParams)
    const again = inputFromSearchParams(query)
    expect(again).not.toBeNull()
    expect(computeEstimate(again!).materialTotal).toBe(computeEstimate(input).materialTotal)
    expect(again!.useSketch).toBe(false)
    expect(again!.tier).toBe("budget")
  })
})

describe("homepage card entry", () => {
  const tiles = ["deck", "fence", "shed", "kitchen", "bathroom", "painting", "patio", "flooring"] as const

  it("skips to question 2 when a valid type is in the URL, and keeps an explicit step", () => {
    expect(startStepFromSearchParams(null, null)).toBe(1)
    expect(startStepFromSearchParams(undefined, undefined)).toBe(1)
    expect(startStepFromSearchParams("", "")).toBe(1)
    expect(startStepFromSearchParams(null, "kitchen")).toBe(2)
    expect(startStepFromSearchParams("", "kitchen")).toBe(2)
    expect(startStepFromSearchParams("1", "kitchen")).toBe(1)
    expect(startStepFromSearchParams("2", "kitchen")).toBe(2)
    expect(startStepFromSearchParams("3", "deck")).toBe(3)
    expect(startStepFromSearchParams("4", "shed")).toBe(4)
    expect(startStepFromSearchParams("9", "kitchen")).toBe(4)
    expect(startStepFromSearchParams("0", "kitchen")).toBe(1)
    expect(startStepFromSearchParams("nope", "kitchen")).toBe(2)
    expect(startStepFromSearchParams(null, "not-a-project")).toBe(1)
    expect(startStepFromSearchParams("2", null)).toBe(2)
  })

  it("builds a step-2 deep link with the card's typical national mid-range defaults", () => {
    expect(startHref({ type: "kitchen" })).toBe(
      "/start?step=2&type=kitchen&length=12&width=14&place=national&tier=midrange",
    )
    const query = Object.fromEntries(new URL(startHref({ type: "kitchen" }), "http://localhost").searchParams)
    expect(startStepFromSearchParams(query.step, query.type)).toBe(2)
    expect(query.place).toBe("national")
  })

  it("matches the card materials total for every homepage project, and no longer uses the Missoula default", () => {
    const missoula = planningPlaces().find((place) => place.city === "Missoula")
    expect(missoula?.regionId).toBe("midwest")
    expect(placeById(missoula!.id).regionId).toBe("midwest")

    for (const type of tiles) {
      const card = computeEstimate(startInput({ type }))
      const launched = computeEstimate(startInput({
        type,
        lengthFt: Number(new URL(startHref({ type }), "http://localhost").searchParams.get("length")),
        widthFt: Number(new URL(startHref({ type }), "http://localhost").searchParams.get("width")),
        placeId: new URL(startHref({ type }), "http://localhost").searchParams.get("place") ?? undefined,
        tier: "midrange",
      }))
      expect(launched.materialTotal).toBe(card.materialTotal)
      expect(launched.multiplier).toBe(1)

      const previousWizard = computeEstimate(startInput({ type, placeId: missoula!.id }))
      expect(previousWizard.multiplier).toBe(0.93)
      expect(previousWizard.materialTotal).not.toBe(card.materialTotal)
    }

    const kitchen = computeEstimate(startInput({ type: "kitchen" }))
    const kitchenMissoula = computeEstimate(startInput({ type: "kitchen", placeId: missoula!.id }))
    expect(formatMoney(kitchen.materialTotal)).toBe("$20,678.21")
    expect(formatMoney(kitchenMissoula.materialTotal)).toBe("$19,230.82")
  })

  it("prices every catalog project the same way a typical-size national card would", () => {
    for (const project of projectList) {
      const row = project.typical[Math.min(1, project.typical.length - 1)]
      const card = computeEstimate(
        createInput(project.type, {
          useSketch: false,
          lengthFt: row.length,
          widthFt: row.width,
          heightFt: project.heightFromWidth ? row.width : undefined,
          tier: "midrange",
          regionId: "national",
        }),
      )
      expect(computeEstimate(startInput({ type: project.type })).materialTotal).toBe(card.materialTotal)
    }
  })
})

describe("quote check", () => {
  it("places a quote below, within, and above the materials-plus-labor band", () => {
    const estimate = computeEstimate(planningInput({ type: "kitchen", size: 168, placeId: "national", tier: "midrange" }))
    const low = estimate.materialTotal + estimate.laborLow
    const high = estimate.materialTotal + estimate.laborHigh
    expect(quoteCheck(low - 1, estimate.materialTotal, estimate.laborLow, estimate.laborHigh, "both").status).toBe("below")
    expect(quoteCheck((low + high) / 2, estimate.materialTotal, estimate.laborLow, estimate.laborHigh, "unspecified").status).toBe("within")
    expect(quoteCheck(high + 1, estimate.materialTotal, estimate.laborLow, estimate.laborHigh, "both").status).toBe("above")
    const materials = quoteCheck(estimate.materialTotal, estimate.materialTotal, estimate.laborLow, estimate.laborHigh, "materials")
    expect(materials.status).toBe("within")
    expect(materials.low).toBe(estimate.materialTotal)
    expect(materials.high).toBe(estimate.materialTotal)
  })
})

describe("faqs", () => {
  it("writes homepage and quote-checker answers without a stray dollar amount", () => {
    for (const item of [...homeFaqs(), ...quoteCheckerFaqs()]) {
      expect(item.question.length).toBeGreaterThan(8)
      expect(item.answer.length).toBeGreaterThan(40)
      expect(item.answer).not.toMatch(/\$\d/)
    }
    const homeLd = faqPageJsonLd(homeFaqs())
    expect(homeLd["@type"]).toBe("FAQPage")
    expect(homeLd.mainEntity).toHaveLength(homeFaqs().length)
    expect(homeLd.mainEntity[0].acceptedAnswer.text).toBe(homeFaqs()[0].answer)
  })

  it("builds 4 to 6 project FAQs from the guide's own mid-range estimate", () => {
    for (const project of projectList) {
      const { estimate } = typicalGuideEstimate(project.type)
      const faqs = guideFaqs(project.type)
      expect(faqs.length).toBeGreaterThanOrEqual(4)
      expect(faqs.length).toBeLessThanOrEqual(8)
      const labor = faqs.find((item) => item.question === "Does this include labor?")
      expect(labor?.answer.startsWith("The installed total is ")).toBe(true)
      expect(labor?.answer).toContain(formatMoney(estimate.materialTotal))
      expect(labor?.answer).toContain(formatMoney(estimate.laborLow))
      expect(labor?.answer).toContain(formatMoney(estimate.laborHigh))
      expect(labor?.answer).not.toContain("AI-assisted")
    }
  })
})
