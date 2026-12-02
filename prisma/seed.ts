import { PrismaClient } from "@prisma/client"
import { samples } from "../data/samples"
import { buildFaq, buildMetaDescription, buildNarrative, buildSlug, buildTitle, locationSlug } from "../lib/content"
import { computeEstimate } from "../lib/estimate"
import { sampleInput } from "../lib/library-spec"

const prisma = new PrismaClient()

interface Comparable {
  slug: string
  title: string
  metaDescription: string
  narrative: string
  materialTotal: number
  laborLow: number
  laborHigh: number
  indexable: boolean
  source: string
  visibility: string
  linesJson: string
  faqJson: string
  inputJson: string
}

/** True when nothing a visitor can see or a crawler can read would change. */
function sameContent(row: Comparable, next: Comparable): boolean {
  return (
    row.slug === next.slug &&
    row.title === next.title &&
    row.metaDescription === next.metaDescription &&
    row.narrative === next.narrative &&
    row.linesJson === next.linesJson &&
    row.faqJson === next.faqJson &&
    row.inputJson === next.inputJson &&
    row.indexable === next.indexable &&
    row.source === next.source &&
    row.visibility === next.visibility &&
    Math.abs(row.materialTotal - next.materialTotal) < 0.02 &&
    Math.abs(row.laborLow - next.laborLow) < 0.02 &&
    Math.abs(row.laborHigh - next.laborHigh) < 0.02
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
    const slug = buildSlug(input, estimate, sample.shortId)
    const data = {
      shortId: sample.shortId,
      slug,
      projectType: input.projectType,
      tier: input.tier,
      title: buildTitle(input, estimate),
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
      source: "library",
      visibility: estimate.indexable ? "public" : "private",
      inputJson: JSON.stringify(input),
      linesJson: JSON.stringify(estimate.lines.map((line) => ({ ...line, alternatives: [] }))),
      faqJson: JSON.stringify(buildFaq(input, estimate)),
    }

    const byShort = await prisma.estimate.findUnique({ where: { shortId: sample.shortId } })
    if (byShort) {
      const createdAt = new Date(sample.createdAt)
      const contentSame = sameContent(byShort, data)
      if (contentSame && byShort.createdAt.getTime() === createdAt.getTime()) {
        unchanged += 1
        continue
      }
      // Library rows were first written on LIBRARY_CREATED_AT. Rows that predate the fix carry
      // invented July to October dates, so the date is corrected here. updatedAt only moves
      // when the page content really changed; a date-only correction keeps the old updatedAt.
      await prisma.estimate.update({
        where: { shortId: sample.shortId },
        data: { ...data, createdAt, ...(contentSame ? { updatedAt: byShort.updatedAt } : {}) },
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
