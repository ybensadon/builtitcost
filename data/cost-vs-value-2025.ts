/**
 * 2025 Cost vs. Value Report (38th edition), Zonda / Journal of Light Construction.
 * National and nine regional averages, read from the public region pages on
 * November 30, 2026. Each figure is [job cost, resale value, cost recouped %]
 * as printed on those pages. The national column is the same on every region
 * page; the national summary table rounds some percents to a whole number,
 * and these one-decimal (or whole) figures are the ones printed next to it.
 *
 * A 2026 edition was not on the public JLC or Zonda pages at retrieval.
 * City-level rows for the 119 markets were not copied.
 *
 * https://www.jlconline.com/cost-vs-value/2025/
 */

export const CVV_SOURCE = {
  name: "Zonda and the Journal of Light Construction, 2025 Cost vs. Value Report",
  publicationYear: 2025,
  published: "September 2025",
  url: "https://www.jlconline.com/cost-vs-value/2025/",
  retrieved: "November 30, 2026",
} as const

export const CVV_REGIONS = [
  { id: "new-england", label: "New England" },
  { id: "middle-atlantic", label: "Middle Atlantic" },
  { id: "south-atlantic", label: "South Atlantic" },
  { id: "east-north-central", label: "East North Central" },
  { id: "east-south-central", label: "East South Central" },
  { id: "west-north-central", label: "West North Central" },
  { id: "west-south-central", label: "West South Central" },
  { id: "mountain", label: "Mountain" },
  { id: "pacific", label: "Pacific" },
] as const

export type CvvRegionId = (typeof CVV_REGIONS)[number]["id"]

/** [job cost USD, resale value USD, cost recouped percent as published]. */
export type CvvTriple = readonly [number, number, number]

export interface CvvProject {
  id: string
  name: string
  /** National average, then one triple per CVV_REGIONS entry, in that order. */
  national: CvvTriple
  regions: readonly CvvTriple[]
}

export const cvvProjects: readonly CvvProject[] = [
  {
    id: "garage-door",
    name: "Garage door replacement",
    national: [4672, 12507, 267.7],
    regions: [
      [4317, 15081, 349.3],
      [4501, 15152, 336.6],
      [5126, 11670, 227.7],
      [4357, 12298, 282.2],
      [4288, 9031, 210.6],
      [4760, 10688, 224.5],
      [4409, 11917, 270.3],
      [4968, 11730, 236.1],
      [4604, 12063, 262],
    ],
  },
  {
    id: "entry-door-steel",
    name: "Entry door replacement, steel",
    national: [2435, 5270, 216.4],
    regions: [
      [2547, 4659, 182.9],
      [2684, 5900, 219.8],
      [2398, 5253, 219],
      [2339, 5494, 235],
      [2319, 4314, 186],
      [2387, 4726, 198],
      [2301, 5380, 233.9],
      [2446, 4557, 186.3],
      [2545, 5228, 205.4],
    ],
  },
  {
    id: "stone-veneer",
    name: "Manufactured stone veneer",
    national: [11702, 24328, 207.9],
    regions: [
      [13045, 17290, 132.5],
      [13251, 26598, 200.7],
      [10851, 21394, 197.2],
      [11193, 21337, 190.6],
      [10858, 13939, 128.4],
      [12101, 21455, 177.3],
      [10333, 25061, 242.5],
      [11991, 19398, 161.8],
      [13180, 30538, 231.7],
    ],
  },
  {
    id: "siding-fiber",
    name: "Siding replacement, fiber-cement",
    national: [21485, 24420, 113.7],
    regions: [
      [20678, 29963, 144.9],
      [25666, 25475, 99.3],
      [19628, 23394, 119.2],
      [23515, 23805, 101.2],
      [18260, 17235, 94.4],
      [23470, 24236, 103.3],
      [19672, 22143, 112.6],
      [19455, 20208, 103.9],
      [22555, 29422, 130.4],
    ],
  },
  {
    id: "minor-kitchen",
    name: "Minor kitchen remodel, midrange",
    national: [28458, 32141, 112.9],
    regions: [
      [28936, 38865, 134.3],
      [31212, 33456, 107.2],
      [28567, 31197, 109.2],
      [27005, 27318, 101.2],
      [27034, 28312, 104.7],
      [27880, 26333, 94.5],
      [26762, 31385, 117.3],
      [28490, 31417, 110.3],
      [29728, 38384, 129.1],
    ],
  },
  {
    id: "siding-vinyl",
    name: "Siding replacement, vinyl",
    national: [17950, 17313, 96.5],
    regions: [
      [17590, 16314, 92.7],
      [21175, 20391, 96.3],
      [16491, 15642, 94.9],
      [19139, 15393, 80.4],
      [14596, 11286, 77.3],
      [18907, 15365, 81.3],
      [16542, 16524, 99.9],
      [16979, 18197, 107.2],
      [18507, 18579, 100.4],
    ],
  },
  {
    id: "generator",
    name: "Backup power generator",
    national: [13534, 12902, 95.3],
    regions: [
      [14292, 14688, 102.8],
      [15652, 13675, 87.4],
      [13561, 13089, 96.5],
      [12877, 11651, 90.5],
      [11629, 16174, 139.1],
      [13216, 9124, 69],
      [12915, 13473, 104.3],
      [12481, 9628, 77.1],
      [14637, 14107, 96.4],
    ],
  },
  {
    id: "deck-wood",
    name: "Deck addition, wood",
    national: [18263, 17323, 94.9],
    regions: [
      [20603, 16288, 79.1],
      [22717, 21348, 94],
      [18397, 15243, 82.9],
      [18090, 16733, 92.5],
      [16868, 12013, 71.2],
      [16825, 12365, 73.5],
      [15709, 16743, 106.6],
      [18253, 17753, 97.3],
      [18405, 18874, 102.5],
    ],
  },
  {
    id: "deck-composite",
    name: "Deck addition, composite",
    national: [25096, 22199, 88.5],
    regions: [
      [25817, 24729, 95.8],
      [28209, 27587, 97.8],
      [24347, 21249, 87.3],
      [23918, 21143, 88.4],
      [23692, 10984, 46.4],
      [24208, 19085, 78.8],
      [23631, 22304, 94.4],
      [26342, 21630, 82.1],
      [26891, 19922, 74.1],
    ],
  },
  {
    id: "grand-entrance",
    name: "Grand entrance, fiberglass",
    national: [11754, 9959, 84.7],
    regions: [
      [11953, 10411, 87.1],
      [13251, 11114, 83.9],
      [11489, 9337, 81.3],
      [11591, 9847, 85],
      [10717, 5925, 55.3],
      [11418, 7620, 66.7],
      [11276, 10271, 91.1],
      [11326, 10129, 89.4],
      [12429, 10406, 83.7],
    ],
  },
  {
    id: "bath-midrange",
    name: "Bath remodel, midrange",
    national: [26138, 20915, 80],
    regions: [
      [27559, 24937, 90.5],
      [30158, 24097, 79.9],
      [25609, 19273, 75.3],
      [24910, 17662, 70.9],
      [23409, 19927, 85.1],
      [26879, 20640, 76.8],
      [22995, 18622, 81],
      [24920, 17300, 69.4],
      [27710, 25217, 91],
    ],
  },
  {
    id: "windows-vinyl",
    name: "Window replacement, vinyl",
    national: [22073, 16657, 75.5],
    regions: [
      [21922, 15611, 71.2],
      [23986, 15387, 64.1],
      [21629, 17874, 82.6],
      [22054, 17937, 81.3],
      [20328, 14313, 70.4],
      [22781, 15932, 69.9],
      [20171, 14238, 70.6],
      [21165, 16845, 79.6],
      [23819, 20317, 85.3],
    ],
  },
  {
    id: "hvac",
    name: "HVAC conversion, electrification",
    national: [19484, 14053, 72.1],
    regions: [
      [22177, 20357, 91.8],
      [23450, 16126, 68.8],
      [19208, 14238, 74.1],
      [18669, 13238, 70.9],
      [17174, 13135, 76.5],
      [19374, 12171, 62.8],
      [17241, 11243, 65.2],
      [17886, 14248, 79.7],
      [20724, 15864, 76.5],
    ],
  },
  {
    id: "basement",
    name: "Basement remodel",
    national: [52012, 36905, 71],
    regions: [
      [54505, 38073, 69.9],
      [60644, 38449, 63.4],
      [51409, 39049, 76],
      [49713, 39141, 78.7],
      [44436, 34395, 77.4],
      [51010, 37897, 74.3],
      [49263, 31338, 63.6],
      [49756, 38641, 77.7],
      [55483, 39261, 70.8],
    ],
  },
  {
    id: "windows-wood",
    name: "Window replacement, wood",
    national: [26781, 18764, 70.1],
    regions: [
      [27226, 18987, 69.7],
      [29423, 17797, 60.5],
      [26445, 18916, 71.5],
      [25750, 18063, 70.1],
      [25379, 15896, 62.6],
      [26149, 17897, 68.4],
      [25062, 17660, 70.5],
      [26322, 18994, 72.2],
      [28186, 24618, 87.3],
    ],
  },
  {
    id: "roof-asphalt",
    name: "Roofing replacement, asphalt shingles",
    national: [31871, 21501, 67.5],
    regions: [
      [35701, 22346, 62.6],
      [37201, 21680, 58.3],
      [32253, 22535, 69.9],
      [29253, 20252, 69.2],
      [25939, 21012, 81],
      [30693, 16650, 54.2],
      [27116, 18478, 68.1],
      [28475, 20427, 71.7],
      [36391, 27742, 76.2],
    ],
  },
  {
    id: "bath-universal",
    name: "Bath remodel, universal design",
    national: [42183, 25812, 61.2],
    regions: [
      [43119, 25963, 60.2],
      [46763, 29995, 64.1],
      [41203, 25319, 61.5],
      [40855, 23782, 58.2],
      [39243, 27528, 70.1],
      [43572, 25845, 59.3],
      [36046, 23387, 64.9],
      [40482, 24833, 61.3],
      [45921, 26069, 56.8],
    ],
  },
  {
    id: "bath-addition-mid",
    name: "Bathroom addition, midrange",
    national: [60645, 32347, 53.3],
    regions: [
      [63783, 28077, 44],
      [69715, 38448, 55.1],
      [59039, 30352, 51.4],
      [57427, 30613, 53.3],
      [54032, 31938, 59.1],
      [61850, 32877, 53.2],
      [54735, 28567, 52.2],
      [59162, 28052, 47.4],
      [65326, 37552, 57.5],
    ],
  },
  {
    id: "kitchen-major-mid",
    name: "Major kitchen remodel, midrange",
    national: [82793, 42130, 50.9],
    regions: [
      [84000, 42357, 50.4],
      [89679, 43933, 49],
      [81076, 40660, 50.2],
      [83113, 40038, 48.2],
      [77908, 41757, 53.6],
      [80850, 47657, 58.9],
      [77742, 39806, 51.2],
      [81538, 40218, 49.3],
      [86480, 49467, 57.2],
    ],
  },
  {
    id: "roof-metal",
    name: "Roofing replacement, metal",
    national: [51865, 25972, 50.1],
    regions: [
      [56282, 21904, 38.9],
      [60116, 27270, 45.4],
      [50181, 28374, 56.5],
      [47473, 21812, 45.9],
      [41256, 23762, 57.6],
      [50520, 22527, 44.6],
      [44505, 22472, 50.5],
      [46579, 25296, 54.3],
      [62152, 31711, 51],
    ],
  },
  {
    id: "patio",
    name: "Backyard patio",
    national: [51454, 23672, 46],
    regions: [
      [53455, 31584, 59.1],
      [55954, 24939, 44.6],
      [49982, 21723, 43.5],
      [49196, 22542, 45.8],
      [49085, 11632, 23.7],
      [51778, 16996, 32.8],
      [48480, 27604, 56.9],
      [52218, 20007, 38.3],
      [54965, 25179, 45.8],
    ],
  },
  {
    id: "bath-upscale",
    name: "Bath remodel, upscale",
    national: [81612, 34000, 41.7],
    regions: [
      [83877, 37705, 45],
      [90090, 38055, 42.2],
      [80222, 33222, 41.4],
      [78684, 28654, 36.4],
      [75726, 36024, 47.6],
      [83153, 33043, 39.7],
      [73185, 32295, 44.1],
      [79492, 28969, 36.4],
      [86863, 38654, 44.5],
    ],
  },
  {
    id: "adu",
    name: "Accessory dwelling unit",
    national: [166406, 68656, 41.3],
    regions: [
      [173734, 70654, 40.7],
      [191114, 74852, 39.2],
      [161457, 67626, 41.9],
      [157758, 64636, 41],
      [145541, 70534, 48.5],
      [164402, 72078, 43.8],
      [155517, 62308, 40.1],
      [163509, 74335, 45.5],
      [181004, 70149, 38.8],
    ],
  },
  {
    id: "bath-addition-upscale",
    name: "Bathroom addition, upscale",
    national: [111255, 40526, 36.4],
    regions: [
      [116146, 41268, 35.5],
      [125217, 44538, 35.6],
      [107955, 38956, 36.1],
      [105577, 35261, 33.4],
      [100404, 42522, 42.4],
      [113310, 45266, 39.9],
      [100213, 37108, 37],
      [109606, 41140, 37.5],
      [121772, 46084, 37.8],
    ],
  },
  {
    id: "kitchen-major-upscale",
    name: "Major kitchen remodel, upscale",
    national: [164104, 58561, 35.7],
    regions: [
      [172718, 63959, 37],
      [181994, 63538, 34.9],
      [161511, 57380, 35.5],
      [160333, 55119, 34.4],
      [153105, 56221, 36.7],
      [159347, 60107, 37.7],
      [151557, 52378, 34.6],
      [159439, 55644, 34.9],
      [171950, 66778, 38.8],
    ],
  },
  {
    id: "suite-mid",
    name: "Primary suite addition, midrange",
    national: [170517, 55097, 32.3],
    regions: [
      [181780, 70459, 38.8],
      [195129, 52804, 27.1],
      [165012, 57772, 35],
      [160572, 54514, 33.9],
      [150285, 54161, 36],
      [172589, 67530, 39.1],
      [158320, 51977, 32.8],
      [168492, 45207, 26.8],
      [185431, 59673, 32.2],
    ],
  },
  {
    id: "solar",
    name: "Solar power installation",
    national: [55937, 16625, 29.7],
    regions: [
      [58913, 14495, 24.6],
      [67248, 16888, 25.1],
      [55673, 16149, 29],
      [52869, 16371, 31],
      [47784, 16893, 35.4],
      [54004, 14513, 26.9],
      [51796, 15275, 29.5],
      [51183, 14550, 28.4],
      [60507, 24605, 40.7],
    ],
  },
  {
    id: "suite-upscale",
    name: "Primary suite addition, upscale",
    national: [351613, 63136, 18],
    regions: [
      [374737, 57321, 15.3],
      [401886, 64014, 15.9],
      [338323, 63767, 18.8],
      [329084, 65028, 19.8],
      [308579, 67081, 21.7],
      [356978, 73447, 20.6],
      [321797, 57098, 17.7],
      [350045, 54639, 15.6],
      [390895, 72525, 18.6],
    ],
  },
]

export interface CvvFigure {
  jobCost: number
  resaleValue: number
  costRecoupedPercent: number
}

export function cvvFigure(triple: CvvTriple): CvvFigure {
  return { jobCost: triple[0], resaleValue: triple[1], costRecoupedPercent: triple[2] }
}

export function cvvProject(id: string): CvvProject {
  const project = cvvProjects.find((item) => item.id === id)
  if (!project) throw new Error(`Unknown Cost vs. Value project ${id}`)
  return project
}

export function cvvRegionFigure(project: CvvProject, regionId: CvvRegionId): CvvFigure {
  const index = CVV_REGIONS.findIndex((region) => region.id === regionId)
  const triple = project.regions[index]
  if (!triple) throw new Error(`Missing ${regionId} figures for ${project.id}`)
  return cvvFigure(triple)
}

export function cvvRegionLabel(regionId: CvvRegionId): string {
  return CVV_REGIONS.find((region) => region.id === regionId)?.label ?? regionId
}

export function cvvRegionUrl(regionId: CvvRegionId): string {
  return `https://www.jlconline.com/cost-vs-value/2025/${regionId}/`
}

/**
 * BuildItCost price regions that line up with one Cost vs. Value region.
 * The other price regions mix two report regions, so they stay on the national figure.
 */
export const PRICE_REGION_TO_CVV: Partial<Record<string, CvvRegionId>> = {
  pacific: "pacific",
  mountain: "mountain",
}
