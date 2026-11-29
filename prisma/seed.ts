import { PrismaClient } from "@prisma/client"
import { samples, type SampleSpec } from "../data/samples"
import { buildFaq, buildMetaDescription, buildNarrative, buildSlug, buildTitle, locationSlug } from "../lib/content"
import { computeEstimate, createInput } from "../lib/estimate"
import type { EstimateInput } from "../lib/types"

const prisma = new PrismaClient()

function sampleInput(sample: SampleSpec): EstimateInput {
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
    variant: sample.variant,
    includeCeiling: sample.includeCeiling,
    useSketch: true,
  })
}

function sameEnough(row: {
  slug: string
  title: string
  narrative: string
  materialTotal: number
  linesJson: string
  faqJson: string
  inputJson: string
}, next: {
  slug: string
  title: string
  narrative: string
  materialTotal: number
  linesJson: string
  faqJson: string
  inputJson: string
}): boolean {
  return (
    row.slug === next.slug &&
    row.title === next.title &&
    row.narrative === next.narrative &&
    row.linesJson === next.linesJson &&
    row.faqJson === next.faqJson &&
    row.inputJson === next.inputJson &&
    Math.abs(row.materialTotal - next.materialTotal) < 0.02
  )
}

async function main() {
  const owned = new Set(samples.map((sample) => sample.shortId))
  let created = 0
  let updated = 0
  let unchanged = 0
  let skipped = 0

  for (const sample of samples) {
    const input = sampleInput(sample)
    const estimate = computeEstimate(input)
    const slug = buildSlug(input, estimate.floorArea, sample.shortId)
    const data = {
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
    }

    const byShort = await prisma.estimate.findUnique({ where: { shortId: sample.shortId } })
    if (byShort) {
      if (sameEnough(byShort, data)) {
        unchanged += 1
        continue
      }
      await prisma.estimate.update({
        where: { shortId: sample.shortId },
        data: { ...data, createdAt: byShort.createdAt },
      })
      updated += 1
      console.log(`update ${slug}`)
      continue
    }

    const bySlug = await prisma.estimate.findUnique({ where: { slug } })
    if (bySlug && !owned.has(bySlug.shortId)) {
      skipped += 1
      console.log(`leave user estimate at ${slug}`)
      continue
    }

    await prisma.estimate.create({
      data: { ...data, createdAt: new Date(sample.createdAt) },
    })
    created += 1
    console.log(`create ${slug}  $${Math.round(estimate.materialTotal).toLocaleString("en-US")}`)
  }

  console.log(`seed samples: ${samples.length} created ${created} updated ${updated} unchanged ${unchanged} skipped ${skipped}`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
