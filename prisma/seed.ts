import { PrismaClient } from "@prisma/client"
import { buildFaq, buildMetaDescription, buildNarrative, buildSlug, buildTitle, locationSlug } from "../lib/content"
import { computeEstimate, createInput } from "../lib/estimate"
import type { EstimateInput, FloorMaterial, FixtureSet, ProjectType, Tier } from "../lib/types"

const prisma = new PrismaClient()

interface Sample {
  shortId: string
  projectType: ProjectType
  tier: Tier
  lengthFt: number
  widthFt: number
  heightFt?: number
  city: string
  state: string
  regionId: string
  zip: string
  floorMaterial?: FloorMaterial
  fixtureSet?: FixtureSet
  includeIsland?: boolean
  includeRailing?: boolean
  pitchRise?: number
  includeEgress?: boolean
  tearOff?: boolean
  createdAt: string
}

const samples: Sample[] = [
  { shortId: "a7k2m", projectType: "kitchen", tier: "budget", lengthFt: 10, widthFt: 12, city: "Columbus", state: "OH", regionId: "midwest", zip: "43215", includeIsland: false, createdAt: "2026-09-04T15:00:00.000Z" },
  { shortId: "b3n8q", projectType: "kitchen", tier: "midrange", lengthFt: 12, widthFt: 14, city: "Austin", state: "TX", regionId: "south-central", zip: "78704", includeIsland: true, createdAt: "2026-09-18T15:00:00.000Z" },
  { shortId: "c5p1r", projectType: "kitchen", tier: "premium", lengthFt: 14, widthFt: 16, city: "Seattle", state: "WA", regionId: "high-cost", zip: "98112", includeIsland: true, createdAt: "2026-10-02T15:00:00.000Z" },
  { shortId: "d2w6t", projectType: "kitchen", tier: "midrange", lengthFt: 11, widthFt: 13, city: "Denver", state: "CO", regionId: "mountain", zip: "80205", includeIsland: false, createdAt: "2026-10-09T15:00:00.000Z" },
  { shortId: "e9h4v", projectType: "bathroom", tier: "budget", lengthFt: 5, widthFt: 8, city: "Atlanta", state: "GA", regionId: "southeast", zip: "30308", fixtureSet: "alcove-tub", createdAt: "2026-09-08T15:00:00.000Z" },
  { shortId: "f1j7x", projectType: "bathroom", tier: "midrange", lengthFt: 8, widthFt: 9, city: "Chicago", state: "IL", regionId: "midwest", zip: "60614", fixtureSet: "tub-shower", createdAt: "2026-09-22T15:00:00.000Z" },
  { shortId: "g8k3z", projectType: "bathroom", tier: "premium", lengthFt: 10, widthFt: 12, city: "Miami", state: "FL", regionId: "southeast", zip: "33133", fixtureSet: "walk-in-shower", createdAt: "2026-10-14T15:00:00.000Z" },
  { shortId: "h6m2b", projectType: "flooring", tier: "midrange", lengthFt: 18, widthFt: 22, city: "Dallas", state: "TX", regionId: "south-central", zip: "75204", floorMaterial: "engineered", createdAt: "2026-09-12T15:00:00.000Z" },
  { shortId: "i4n9c", projectType: "flooring", tier: "premium", lengthFt: 28, widthFt: 30, city: "Phoenix", state: "AZ", regionId: "mountain", zip: "85004", floorMaterial: "tile", createdAt: "2026-10-06T15:00:00.000Z" },
  { shortId: "j2p5d", projectType: "flooring", tier: "budget", lengthFt: 14, widthFt: 16, city: "Minneapolis", state: "MN", regionId: "midwest", zip: "55401", floorMaterial: "lvp", createdAt: "2026-10-20T15:00:00.000Z" },
  { shortId: "k7q1e", projectType: "painting", tier: "midrange", lengthFt: 12, widthFt: 15, heightFt: 9, city: "Portland", state: "OR", regionId: "pacific", zip: "97205", createdAt: "2026-09-15T15:00:00.000Z" },
  { shortId: "l3r8f", projectType: "painting", tier: "budget", lengthFt: 20, widthFt: 24, city: "Charlotte", state: "NC", regionId: "southeast", zip: "28202", createdAt: "2026-10-11T15:00:00.000Z" },
  { shortId: "m5s2g", projectType: "drywall", tier: "midrange", lengthFt: 16, widthFt: 18, city: "Columbus", state: "OH", regionId: "midwest", zip: "43206", createdAt: "2026-09-28T15:00:00.000Z" },
  { shortId: "n8t4h", projectType: "drywall", tier: "premium", lengthFt: 22, widthFt: 26, city: "Denver", state: "CO", regionId: "mountain", zip: "80211", createdAt: "2026-10-18T15:00:00.000Z" },
  { shortId: "o1u6j", projectType: "deck", tier: "midrange", lengthFt: 16, widthFt: 12, heightFt: 3, city: "Atlanta", state: "GA", regionId: "southeast", zip: "30309", includeRailing: true, createdAt: "2026-09-20T15:00:00.000Z" },
  { shortId: "p9v3k", projectType: "deck", tier: "premium", lengthFt: 20, widthFt: 14, heightFt: 4, city: "Seattle", state: "WA", regionId: "high-cost", zip: "98103", includeRailing: true, createdAt: "2026-10-22T15:00:00.000Z" },
  { shortId: "q4w7l", projectType: "roofing", tier: "midrange", lengthFt: 40, widthFt: 28, city: "Dallas", state: "TX", regionId: "south-central", zip: "75214", pitchRise: 6, createdAt: "2026-09-25T15:00:00.000Z" },
  { shortId: "r2x5m", projectType: "roofing", tier: "premium", lengthFt: 48, widthFt: 32, city: "Miami", state: "FL", regionId: "southeast", zip: "33139", pitchRise: 5, tearOff: true, createdAt: "2026-10-16T15:00:00.000Z" },
  { shortId: "s6y8n", projectType: "basement", tier: "midrange", lengthFt: 24, widthFt: 18, city: "Chicago", state: "IL", regionId: "midwest", zip: "60618", createdAt: "2026-10-01T15:00:00.000Z" },
  { shortId: "t3z1p", projectType: "basement", tier: "budget", lengthFt: 28, widthFt: 20, city: "Minneapolis", state: "MN", regionId: "midwest", zip: "55408", includeEgress: true, createdAt: "2026-10-24T15:00:00.000Z" },
]

function sampleInput(sample: Sample): EstimateInput {
  return createInput(sample.projectType, {
    tier: sample.tier,
    lengthFt: sample.lengthFt,
    widthFt: sample.widthFt,
    heightFt: sample.heightFt,
    city: sample.city,
    state: sample.state,
    regionId: sample.regionId,
    zip: sample.zip,
    floorMaterial: sample.floorMaterial,
    fixtureSet: sample.fixtureSet,
    includeIsland: sample.includeIsland,
    includeRailing: sample.includeRailing,
    pitchRise: sample.pitchRise,
    includeEgress: sample.includeEgress,
    tearOff: sample.tearOff,
    useSketch: true,
  })
}

async function main() {
  const ids = samples.map((sample) => sample.shortId)
  const existing = await prisma.estimate.findMany({
    where: { shortId: { in: ids } },
    select: { shortId: true },
  })
  const present = new Set(existing.map((row) => row.shortId))

  for (const sample of samples) {
    if (present.has(sample.shortId)) {
      console.log(`skip ${sample.shortId}`)
      continue
    }
    const input = sampleInput(sample)
    const estimate = computeEstimate(input)
    const slug = buildSlug(input, estimate.floorArea, sample.shortId)
    await prisma.estimate.create({
      data: {
        shortId: sample.shortId,
        slug,
        projectType: input.projectType,
        tier: input.tier,
        title: buildTitle(input, estimate.floorArea),
        metaDescription: buildMetaDescription(input, estimate),
        narrative: buildNarrative(input, estimate, sample.shortId),
        city: input.city,
        state: input.state,
        locationSlug: locationSlug(input.city, input.state),
        regionId: estimate.regionId,
        regionLabel: estimate.regionLabel,
        zip: input.zip,
        floorArea: estimate.floorArea,
        materialTotal: estimate.materialTotal,
        laborLow: estimate.laborLow,
        laborHigh: estimate.laborHigh,
        laborBasis: estimate.laborBasis,
        multiplier: estimate.multiplier,
        indexable: estimate.indexable,
        noindexReason: estimate.noindexReason,
        inputJson: JSON.stringify(input),
        linesJson: JSON.stringify(estimate.lines.map((line) => ({ ...line, alternatives: [] }))),
        faqJson: JSON.stringify(buildFaq(input, estimate)),
        createdAt: new Date(sample.createdAt),
        updatedAt: new Date(sample.createdAt),
      },
    })
    console.log(`${slug}  $${Math.round(estimate.materialTotal).toLocaleString("en-US")}`)
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
