import { samples, type SampleSpec } from "@/data/samples"
import { createInput } from "@/lib/estimate"
import type { EstimateInput } from "@/lib/types"

/** The input a library estimate is computed from. Shared by the seed, the redirect generator, and the tests. */
export function sampleInput(sample: SampleSpec): EstimateInput {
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

export { samples }
