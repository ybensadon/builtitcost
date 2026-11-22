export interface Region {
  id: string
  label: string
  detail: string
  multiplier: number
  /** First digit of a US ZIP, when this region is the default match. */
  zipDigits: string[]
}

export const regions: Region[] = [
  {
    id: "national",
    label: "National average",
    detail: "No regional adjustment.",
    multiplier: 1,
    zipDigits: [],
  },
  {
    id: "northeast",
    label: "Northeast",
    detail: "New England, New York, and nearby ZIPs starting with 0 or 1.",
    multiplier: 1.16,
    zipDigits: ["0", "1"],
  },
  {
    id: "mid-atlantic",
    label: "Mid-Atlantic",
    detail: "ZIPs starting with 2.",
    multiplier: 1.05,
    zipDigits: ["2"],
  },
  {
    id: "southeast",
    label: "Southeast",
    detail: "ZIPs starting with 3.",
    multiplier: 0.9,
    zipDigits: ["3"],
  },
  {
    id: "midwest",
    label: "Midwest",
    detail: "ZIPs starting with 4, 5, or 6.",
    multiplier: 0.93,
    zipDigits: ["4", "5", "6"],
  },
  {
    id: "south-central",
    label: "South Central",
    detail: "ZIPs starting with 7, including Texas.",
    multiplier: 0.9,
    zipDigits: ["7"],
  },
  {
    id: "mountain",
    label: "Mountain West",
    detail: "ZIPs starting with 8.",
    multiplier: 1.02,
    zipDigits: ["8"],
  },
  {
    id: "pacific",
    label: "Pacific",
    detail: "ZIPs starting with 9.",
    multiplier: 1.18,
    zipDigits: ["9"],
  },
  {
    id: "high-cost",
    label: "High-cost metro",
    detail: "A manual choice for New York, San Francisco, Boston, Seattle, and similar markets.",
    multiplier: 1.34,
    zipDigits: [],
  },
]

export function regionById(id: string | undefined): Region {
  return regions.find((region) => region.id === id) ?? regions[0]
}

export function regionFromZip(zip: string): Region | null {
  const digit = zip.trim()[0]
  if (!digit || !/\d/.test(digit)) return null
  return regions.find((region) => region.zipDigits.includes(digit)) ?? null
}
