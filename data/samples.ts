import type { FloorMaterial, FixtureSet, ProjectType, Tier } from "@/lib/types"

export interface SampleSpec {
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
  variant?: string
  includeCeiling?: boolean
  createdAt: string
}

/** Original published samples. Dimensions, cities, and short ids stay put so their URLs do not move. */
const original: SampleSpec[] = [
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

const added: SampleSpec[] = [
  { shortId: "f1a01", projectType: "fence", tier: "budget", variant: "pt-picket", lengthFt: 60, widthFt: 4, heightFt: 4, city: "Columbus", state: "OH", regionId: "midwest", zip: "43215", createdAt: "2026-07-02T15:00:00.000Z" },
  { shortId: "f1a02", projectType: "fence", tier: "midrange", variant: "pt-picket", lengthFt: 100, widthFt: 4, heightFt: 4, city: "Omaha", state: "NE", regionId: "midwest", zip: "68102", createdAt: "2026-07-06T15:00:00.000Z" },
  { shortId: "f1a03", projectType: "fence", tier: "budget", variant: "pt-privacy", lengthFt: 80, widthFt: 6, heightFt: 6, city: "Atlanta", state: "GA", regionId: "southeast", zip: "30318", createdAt: "2026-07-09T15:00:00.000Z" },
  { shortId: "f1a04", projectType: "fence", tier: "midrange", variant: "pt-privacy", lengthFt: 120, widthFt: 6, heightFt: 6, city: "Dallas", state: "TX", regionId: "south-central", zip: "75206", createdAt: "2026-07-12T15:00:00.000Z" },
  { shortId: "f1a05", projectType: "fence", tier: "midrange", variant: "pt-privacy", lengthFt: 160, widthFt: 6, heightFt: 6, city: "Charlotte", state: "NC", regionId: "mid-atlantic", zip: "28205", createdAt: "2026-07-15T15:00:00.000Z" },
  { shortId: "f1a06", projectType: "fence", tier: "midrange", variant: "cedar-picket", lengthFt: 70, widthFt: 4, heightFt: 4, city: "Portland", state: "OR", regionId: "pacific", zip: "97202", createdAt: "2026-07-18T15:00:00.000Z" },
  { shortId: "f1a07", projectType: "fence", tier: "premium", variant: "cedar-privacy", lengthFt: 90, widthFt: 6, heightFt: 6, city: "Seattle", state: "WA", regionId: "high-cost", zip: "98115", createdAt: "2026-07-21T15:00:00.000Z" },
  { shortId: "f1a08", projectType: "fence", tier: "premium", variant: "cedar-privacy", lengthFt: 110, widthFt: 6, heightFt: 6, city: "Denver", state: "CO", regionId: "mountain", zip: "80220", createdAt: "2026-07-24T15:00:00.000Z" },
  { shortId: "f1a09", projectType: "fence", tier: "midrange", variant: "cedar-privacy", lengthFt: 50, widthFt: 6, heightFt: 6, city: "Boise", state: "ID", regionId: "mountain", zip: "83702", createdAt: "2026-07-27T15:00:00.000Z" },
  { shortId: "f1a10", projectType: "fence", tier: "budget", variant: "pt-privacy", lengthFt: 200, widthFt: 6, heightFt: 6, city: "Kansas City", state: "MO", regionId: "midwest", zip: "64108", createdAt: "2026-07-30T15:00:00.000Z" },

  { shortId: "c2b01", projectType: "concrete", tier: "budget", variant: "slab-4", lengthFt: 10, widthFt: 10, heightFt: 0.33, city: "Austin", state: "TX", regionId: "south-central", zip: "78745", createdAt: "2026-08-02T15:00:00.000Z" },
  { shortId: "c2b02", projectType: "concrete", tier: "midrange", variant: "slab-4", lengthFt: 12, widthFt: 12, heightFt: 0.33, city: "Nashville", state: "TN", regionId: "southeast", zip: "37206", createdAt: "2026-08-04T15:00:00.000Z" },
  { shortId: "c2b03", projectType: "concrete", tier: "midrange", variant: "slab-6", lengthFt: 10, widthFt: 12, heightFt: 0.5, city: "Madison", state: "WI", regionId: "midwest", zip: "53703", createdAt: "2026-08-06T15:00:00.000Z" },
  { shortId: "c2b04", projectType: "concrete", tier: "budget", variant: "slab-4", lengthFt: 8, widthFt: 10, heightFt: 0.33, city: "Tucson", state: "AZ", regionId: "mountain", zip: "85701", createdAt: "2026-08-08T15:00:00.000Z" },
  { shortId: "c2b05", projectType: "concrete", tier: "midrange", variant: "slab-4", lengthFt: 12, widthFt: 16, heightFt: 0.33, city: "Sacramento", state: "CA", regionId: "pacific", zip: "95814", createdAt: "2026-08-10T15:00:00.000Z" },
  { shortId: "c2b06", projectType: "concrete", tier: "premium", variant: "slab-6", lengthFt: 14, widthFt: 14, heightFt: 0.5, city: "Minneapolis", state: "MN", regionId: "midwest", zip: "55403", createdAt: "2026-08-12T15:00:00.000Z" },
  { shortId: "c2b07", projectType: "concrete", tier: "budget", variant: "slab-4", lengthFt: 8, widthFt: 8, heightFt: 0.33, city: "Pittsburgh", state: "PA", regionId: "northeast", zip: "15222", createdAt: "2026-08-14T15:00:00.000Z" },
  { shortId: "c2b08", projectType: "concrete", tier: "midrange", variant: "piers", lengthFt: 12, widthFt: 12, heightFt: 1, city: "Spokane", state: "WA", regionId: "pacific", zip: "99201", createdAt: "2026-08-16T15:00:00.000Z" },

  { shortId: "p3c01", projectType: "patio", tier: "budget", lengthFt: 10, widthFt: 12, city: "Indianapolis", state: "IN", regionId: "midwest", zip: "46204", createdAt: "2026-08-18T15:00:00.000Z" },
  { shortId: "p3c02", projectType: "patio", tier: "midrange", lengthFt: 12, widthFt: 16, city: "Tampa", state: "FL", regionId: "southeast", zip: "33606", createdAt: "2026-08-20T15:00:00.000Z" },
  { shortId: "p3c03", projectType: "patio", tier: "midrange", lengthFt: 14, widthFt: 18, city: "Salt Lake City", state: "UT", regionId: "mountain", zip: "84101", createdAt: "2026-08-22T15:00:00.000Z" },
  { shortId: "p3c04", projectType: "patio", tier: "premium", lengthFt: 16, widthFt: 20, city: "San Francisco", state: "CA", regionId: "high-cost", zip: "94110", createdAt: "2026-08-24T15:00:00.000Z" },
  { shortId: "p3c05", projectType: "patio", tier: "midrange", lengthFt: 12, widthFt: 14, city: "Richmond", state: "VA", regionId: "mid-atlantic", zip: "23220", createdAt: "2026-08-26T15:00:00.000Z" },

  { shortId: "r4d01", projectType: "counters", tier: "budget", variant: "laminate", lengthFt: 10, widthFt: 12, city: "Cleveland", state: "OH", regionId: "midwest", zip: "44113", includeIsland: false, createdAt: "2026-08-03T15:00:00.000Z" },
  { shortId: "r4d02", projectType: "counters", tier: "midrange", variant: "laminate", lengthFt: 12, widthFt: 14, city: "Albuquerque", state: "NM", regionId: "mountain", zip: "87102", createdAt: "2026-08-05T15:00:00.000Z" },
  { shortId: "r4d03", projectType: "counters", tier: "midrange", variant: "butcher", lengthFt: 11, widthFt: 13, city: "Providence", state: "RI", regionId: "northeast", zip: "02903", createdAt: "2026-08-07T15:00:00.000Z" },
  { shortId: "r4d04", projectType: "counters", tier: "premium", variant: "butcher", lengthFt: 14, widthFt: 12, city: "Portland", state: "ME", regionId: "northeast", zip: "04101", createdAt: "2026-08-09T15:00:00.000Z" },
  { shortId: "r4d05", projectType: "counters", tier: "midrange", variant: "quartz", lengthFt: 12, widthFt: 14, city: "Austin", state: "TX", regionId: "south-central", zip: "78702", createdAt: "2026-08-11T15:00:00.000Z" },
  { shortId: "r4d06", projectType: "counters", tier: "premium", variant: "quartz", lengthFt: 14, widthFt: 16, city: "Seattle", state: "WA", regionId: "high-cost", zip: "98116", includeIsland: true, createdAt: "2026-08-13T15:00:00.000Z" },
  { shortId: "r4d07", projectType: "counters", tier: "premium", variant: "quartz", lengthFt: 16, widthFt: 14, city: "Boston", state: "MA", regionId: "high-cost", zip: "02116", includeIsland: true, createdAt: "2026-08-15T15:00:00.000Z" },

  { shortId: "b5e01", projectType: "cabinets", tier: "budget", variant: "doors", lengthFt: 10, widthFt: 12, city: "Milwaukee", state: "WI", regionId: "midwest", zip: "53202", createdAt: "2026-08-17T15:00:00.000Z" },
  { shortId: "b5e02", projectType: "cabinets", tier: "midrange", variant: "doors", lengthFt: 12, widthFt: 14, city: "Raleigh", state: "NC", regionId: "mid-atlantic", zip: "27601", createdAt: "2026-08-19T15:00:00.000Z" },
  { shortId: "b5e03", projectType: "cabinets", tier: "midrange", variant: "doors", lengthFt: 14, widthFt: 16, city: "Burlington", state: "VT", regionId: "northeast", zip: "05401", createdAt: "2026-08-21T15:00:00.000Z" },
  { shortId: "b5e04", projectType: "cabinets", tier: "midrange", variant: "reface", lengthFt: 11, widthFt: 13, city: "Louisville", state: "KY", regionId: "midwest", zip: "40202", createdAt: "2026-08-23T15:00:00.000Z" },
  { shortId: "b5e05", projectType: "cabinets", tier: "midrange", variant: "reface", lengthFt: 13, widthFt: 15, city: "Phoenix", state: "AZ", regionId: "mountain", zip: "85016", createdAt: "2026-08-25T15:00:00.000Z" },
  { shortId: "b5e06", projectType: "cabinets", tier: "premium", variant: "reface", lengthFt: 15, widthFt: 16, city: "Oakland", state: "CA", regionId: "pacific", zip: "94611", createdAt: "2026-08-27T15:00:00.000Z" },

  { shortId: "s6f01", projectType: "backsplash", tier: "budget", variant: "field", lengthFt: 16, widthFt: 14, city: "Detroit", state: "MI", regionId: "midwest", zip: "48201", createdAt: "2026-08-28T15:00:00.000Z" },
  { shortId: "s6f02", projectType: "backsplash", tier: "midrange", variant: "field", lengthFt: 12, widthFt: 14, city: "Houston", state: "TX", regionId: "south-central", zip: "77006", createdAt: "2026-08-29T15:00:00.000Z" },
  { shortId: "s6f03", projectType: "backsplash", tier: "midrange", variant: "field", lengthFt: 14, widthFt: 16, city: "Chicago", state: "IL", regionId: "midwest", zip: "60622", createdAt: "2026-08-30T15:00:00.000Z" },
  { shortId: "s6f04", projectType: "backsplash", tier: "midrange", variant: "full", lengthFt: 12, widthFt: 10, heightFt: 9, city: "Philadelphia", state: "PA", regionId: "northeast", zip: "19103", createdAt: "2026-08-31T15:00:00.000Z" },
  { shortId: "s6f05", projectType: "backsplash", tier: "premium", variant: "full", lengthFt: 16, widthFt: 12, heightFt: 9, city: "Los Angeles", state: "CA", regionId: "high-cost", zip: "90026", createdAt: "2026-09-01T15:00:00.000Z" },

  { shortId: "v7g01", projectType: "vanity", tier: "budget", variant: "single", lengthFt: 5, widthFt: 8, city: "Memphis", state: "TN", regionId: "southeast", zip: "38103", createdAt: "2026-09-02T15:00:00.000Z" },
  { shortId: "v7g02", projectType: "vanity", tier: "midrange", variant: "single", lengthFt: 6, widthFt: 8, city: "Cincinnati", state: "OH", regionId: "midwest", zip: "45202", createdAt: "2026-09-03T15:00:00.000Z" },
  { shortId: "v7g03", projectType: "vanity", tier: "midrange", variant: "single", lengthFt: 8, widthFt: 8, city: "Hartford", state: "CT", regionId: "northeast", zip: "06103", createdAt: "2026-09-05T15:00:00.000Z" },
  { shortId: "v7g04", projectType: "vanity", tier: "midrange", variant: "double", lengthFt: 10, widthFt: 10, city: "Scottsdale", state: "AZ", regionId: "mountain", zip: "85251", createdAt: "2026-09-06T15:00:00.000Z" },
  { shortId: "v7g05", projectType: "vanity", tier: "premium", variant: "double", lengthFt: 12, widthFt: 10, city: "Miami", state: "FL", regionId: "southeast", zip: "33143", createdAt: "2026-09-07T15:00:00.000Z" },

  { shortId: "l8h01", projectType: "flooring", tier: "budget", lengthFt: 12, widthFt: 14, city: "Oklahoma City", state: "OK", regionId: "south-central", zip: "73102", floorMaterial: "lvp", createdAt: "2026-09-09T15:00:00.000Z" },
  { shortId: "l8h02", projectType: "flooring", tier: "midrange", lengthFt: 16, widthFt: 18, city: "Buffalo", state: "NY", regionId: "northeast", zip: "14202", floorMaterial: "laminate", createdAt: "2026-09-10T15:00:00.000Z" },
  { shortId: "l8h03", projectType: "flooring", tier: "midrange", lengthFt: 18, widthFt: 20, city: "Boulder", state: "CO", regionId: "mountain", zip: "80302", floorMaterial: "engineered", createdAt: "2026-09-11T15:00:00.000Z" },
  { shortId: "l8h04", projectType: "flooring", tier: "premium", lengthFt: 14, widthFt: 16, city: "Charleston", state: "SC", regionId: "mid-atlantic", zip: "29403", floorMaterial: "tile", createdAt: "2026-09-13T15:00:00.000Z" },
  { shortId: "l8h05", projectType: "flooring", tier: "budget", lengthFt: 20, widthFt: 16, city: "Des Moines", state: "IA", regionId: "midwest", zip: "50309", floorMaterial: "carpet", createdAt: "2026-09-14T15:00:00.000Z" },

  { shortId: "n9i01", projectType: "painting", tier: "budget", lengthFt: 12, widthFt: 12, heightFt: 8, city: "Tacoma", state: "WA", regionId: "pacific", zip: "98402", createdAt: "2026-09-16T15:00:00.000Z" },
  { shortId: "n9i02", projectType: "painting", tier: "midrange", lengthFt: 16, widthFt: 20, heightFt: 9, city: "Baltimore", state: "MD", regionId: "mid-atlantic", zip: "21201", createdAt: "2026-09-17T15:00:00.000Z" },
  { shortId: "n9i03", projectType: "painting", tier: "premium", lengthFt: 22, widthFt: 18, heightFt: 9, city: "Ann Arbor", state: "MI", regionId: "midwest", zip: "48104", createdAt: "2026-09-19T15:00:00.000Z" },

  { shortId: "d0j01", projectType: "drywall", tier: "midrange", variant: "patch", lengthFt: 12, widthFt: 14, heightFt: 8, city: "St. Louis", state: "MO", regionId: "midwest", zip: "63108", includeCeiling: true, createdAt: "2026-09-21T15:00:00.000Z" },
  { shortId: "d0j02", projectType: "drywall", tier: "budget", variant: "patch", lengthFt: 16, widthFt: 12, heightFt: 8, city: "Birmingham", state: "AL", regionId: "southeast", zip: "35203", includeCeiling: true, createdAt: "2026-09-23T15:00:00.000Z" },
  { shortId: "d0j03", projectType: "drywall", tier: "midrange", lengthFt: 14, widthFt: 18, heightFt: 8, city: "Reno", state: "NV", regionId: "mountain", zip: "89501", createdAt: "2026-09-24T15:00:00.000Z" },

  { shortId: "e1k01", projectType: "decking", tier: "budget", variant: "pt", lengthFt: 12, widthFt: 10, city: "Knoxville", state: "TN", regionId: "southeast", zip: "37902", createdAt: "2026-09-26T15:00:00.000Z" },
  { shortId: "e1k02", projectType: "decking", tier: "midrange", variant: "pt", lengthFt: 16, widthFt: 12, city: "Wichita", state: "KS", regionId: "midwest", zip: "67202", createdAt: "2026-09-27T15:00:00.000Z" },
  { shortId: "e1k03", projectType: "decking", tier: "midrange", variant: "cedar", lengthFt: 14, widthFt: 12, city: "Bend", state: "OR", regionId: "pacific", zip: "97701", createdAt: "2026-09-29T15:00:00.000Z" },
  { shortId: "e1k04", projectType: "decking", tier: "midrange", variant: "composite", lengthFt: 16, widthFt: 14, city: "Virginia Beach", state: "VA", regionId: "mid-atlantic", zip: "23451", createdAt: "2026-09-30T15:00:00.000Z" },
  { shortId: "e1k05", projectType: "decking", tier: "premium", variant: "composite", lengthFt: 20, widthFt: 12, city: "San Jose", state: "CA", regionId: "high-cost", zip: "95112", createdAt: "2026-10-03T15:00:00.000Z" },

  { shortId: "g2l01", projectType: "gutters", tier: "budget", variant: "vinyl", lengthFt: 36, widthFt: 24, heightFt: 10, city: "Fresno", state: "CA", regionId: "pacific", zip: "93721", createdAt: "2026-10-04T15:00:00.000Z" },
  { shortId: "g2l02", projectType: "gutters", tier: "midrange", variant: "aluminum", lengthFt: 44, widthFt: 28, heightFt: 10, city: "Grand Rapids", state: "MI", regionId: "midwest", zip: "49503", createdAt: "2026-10-05T15:00:00.000Z" },
  { shortId: "g2l03", projectType: "gutters", tier: "midrange", variant: "aluminum", lengthFt: 52, widthFt: 30, heightFt: 12, city: "Jacksonville", state: "FL", regionId: "southeast", zip: "32204", createdAt: "2026-10-07T15:00:00.000Z" },
  { shortId: "g2l04", projectType: "gutters", tier: "premium", variant: "aluminum", lengthFt: 60, widthFt: 32, heightFt: 18, city: "Newark", state: "NJ", regionId: "high-cost", zip: "07102", createdAt: "2026-10-08T15:00:00.000Z" },

  { shortId: "h3m01", projectType: "siding", tier: "midrange", variant: "vinyl", lengthFt: 40, widthFt: 28, heightFt: 9, city: "Fort Worth", state: "TX", regionId: "south-central", zip: "76102", createdAt: "2026-10-10T15:00:00.000Z" },
  { shortId: "h3m02", projectType: "siding", tier: "premium", variant: "fiber", lengthFt: 48, widthFt: 32, heightFt: 9, city: "Colorado Springs", state: "CO", regionId: "mountain", zip: "80903", createdAt: "2026-10-12T15:00:00.000Z" },

  { shortId: "w4n01", projectType: "windows", tier: "budget", variant: "dh", lengthFt: 16, widthFt: 8, city: "Akron", state: "OH", regionId: "midwest", zip: "44308", createdAt: "2026-10-13T15:00:00.000Z" },
  { shortId: "w4n02", projectType: "windows", tier: "midrange", variant: "slider", lengthFt: 12, widthFt: 8, city: "Naperville", state: "IL", regionId: "midwest", zip: "60540", createdAt: "2026-10-15T15:00:00.000Z" },

  { shortId: "y5p01", projectType: "driveway", tier: "midrange", variant: "concrete", lengthFt: 40, widthFt: 12, city: "Fort Wayne", state: "IN", regionId: "midwest", zip: "46802", createdAt: "2026-10-17T15:00:00.000Z" },
  { shortId: "y5p02", projectType: "driveway", tier: "budget", variant: "asphalt", lengthFt: 50, widthFt: 10, city: "Baton Rouge", state: "LA", regionId: "south-central", zip: "70802", createdAt: "2026-10-19T15:00:00.000Z" },

  { shortId: "t6q01", projectType: "retaining", tier: "budget", lengthFt: 40, widthFt: 3, heightFt: 3, city: "Chattanooga", state: "TN", regionId: "southeast", zip: "37402", createdAt: "2026-10-21T15:00:00.000Z" },
  { shortId: "t6q02", projectType: "retaining", tier: "premium", lengthFt: 24, widthFt: 4, heightFt: 4, city: "Flagstaff", state: "AZ", regionId: "mountain", zip: "86001", createdAt: "2026-10-23T15:00:00.000Z" },

  { shortId: "u7r01", projectType: "shed", tier: "midrange", lengthFt: 8, widthFt: 12, heightFt: 8, city: "Missoula", state: "MT", regionId: "midwest", zip: "59801", createdAt: "2026-10-25T15:00:00.000Z" },

  { shortId: "o8s01", projectType: "closet", tier: "budget", variant: "reach-in", lengthFt: 8, widthFt: 4, heightFt: 8, city: "Syracuse", state: "NY", regionId: "northeast", zip: "13202", createdAt: "2026-10-26T15:00:00.000Z" },
  { shortId: "o8s02", projectType: "closet", tier: "midrange", variant: "walk-in", lengthFt: 10, widthFt: 7, heightFt: 8, city: "Plano", state: "TX", regionId: "south-central", zip: "75024", createdAt: "2026-10-27T15:00:00.000Z" },

  { shortId: "a9t01", projectType: "laundry", tier: "midrange", lengthFt: 8, widthFt: 9, heightFt: 8, city: "Green Bay", state: "WI", regionId: "midwest", zip: "54301", floorMaterial: "lvp", createdAt: "2026-10-28T15:00:00.000Z" },
  { shortId: "i0u01", projectType: "office", tier: "midrange", lengthFt: 11, widthFt: 12, heightFt: 8, city: "Lincoln", state: "NE", regionId: "midwest", zip: "68502", floorMaterial: "lvp", createdAt: "2026-10-29T15:00:00.000Z" },
  { shortId: "z1v01", projectType: "addition", tier: "midrange", lengthFt: 12, widthFt: 16, heightFt: 8, city: "Durham", state: "NC", regionId: "mid-atlantic", zip: "27701", createdAt: "2026-10-30T15:00:00.000Z" },
]

export const samples: SampleSpec[] = [...original, ...added]
