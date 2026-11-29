/**
 * Self-hosted project photos. Every file is in public/media and came from
 * Wikimedia Commons under a license that allows commercial reuse.
 * CC BY and CC BY-SA pages must show the author, source, and license.
 */

export interface StockPhoto {
  id: string
  file: string
  alt: string
  sourceUrl: string
  author: string
  license: string
  licenseUrl: string
}

export const stockPhotos: StockPhoto[] = [
  {
    id: "picket-wood",
    file: "/media/picket-wood.webp",
    alt: "Weathered wood picket fence with gaps between the boards",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Picket_fence_simple.jpg",
    author: "SidP",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
  {
    id: "picket-white",
    file: "/media/picket-white.webp",
    alt: "White picket fence beside a flower garden",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:HFF!_(14928646235).jpg",
    author: "June Marie",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
  },
  {
    id: "privacy-boards",
    file: "/media/privacy-boards.webp",
    alt: "Vertical boards of a wood privacy fence",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Wood_fence_close_up.jpg",
    author: "Georges Grondin",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
  {
    id: "privacy-mix",
    file: "/media/privacy-mix.webp",
    alt: "Close view of natural and dark-stained fence boards",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Fence_Detail.jpg",
    author: "Si Griffiths",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    id: "quartz-waterfall",
    file: "/media/quartz-waterfall.webp",
    alt: "Light quartz kitchen counter with a waterfall edge",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Engineered_quartz_kitchen_countertop_with_waterfall.jpg",
    author: "Stilfehler",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "quartz-island",
    file: "/media/quartz-island.webp",
    alt: "Quartz island countertop and cabinet fronts in a kitchen",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:California_Kitchen_Countertop_2.jpg",
    author: "Stilfehler",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "kitchen",
    file: "/media/kitchen.webp",
    alt: "Kitchen with painted cabinets, stone counters, and a tile backsplash",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Blue_white_kitchen_interior_(Unsplash).jpg",
    author: "NeONBRAND",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    id: "vanity",
    file: "/media/vanity.webp",
    alt: "Double bathroom vanity with vessel sinks and a tiled shower",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Bathroom_Vanities.jpg",
    author: "Pilewam",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "painter",
    file: "/media/painter.webp",
    alt: "Painter finishing an interior wall next to a window",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_home_painter_at_work.jpg",
    author: "E. Stanley Ukeni",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "plank-floor",
    file: "/media/plank-floor.webp",
    alt: "Wood-look plank flooring being installed over underlayment",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Laminate_flooring_assembly_layers_and_preparation.JPG",
    author: "Wasrts",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "house",
    file: "/media/house.webp",
    alt: "House with an asphalt-shingle roof, gutters, windows, siding, and a paved drive",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Beach_House_in_New_Jersey_with_asphalt_shingles.jpg",
    author: "Tallguy0187",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    id: "gutter",
    file: "/media/gutter.webp",
    alt: "Rain running through a house gutter",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:2015-365-185_Gutter_Rain_Dance_(19422570802).jpg",
    author: "cogdogblog",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    id: "window",
    file: "/media/window.webp",
    alt: "Double-hung window in a clapboard wall",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Three-over-three_double-hung_sash_window_at_Poughkeepsie,_NY,_train_station.jpg",
    author: "Daniel Case",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    id: "asphalt",
    file: "/media/asphalt.webp",
    alt: "Asphalt residential driveway",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:2020-03-16_14_58_33_Asphalt_driveway_with_a_thin_overlay_which_is_starting_to_break_apart_along_Rutledge_Avenue_in_the_Parkway_Village_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg",
    author: "Famartin",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    id: "shed",
    file: "/media/shed.webp",
    alt: "Small backyard shed with double doors",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_Shed_in_Mansura.jpg",
    author: "Bart Everson",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    id: "siding",
    file: "/media/siding.webp",
    alt: "Small building with lap siding, a shingle roof, and windows",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:10x12_Vinyl_Manor.jpg",
    author: "SirLogic",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    id: "office",
    file: "/media/office.webp",
    alt: "Home office with a desk, chair, and shelves",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:22_West_-_home_office.jpg",
    author: "AgnosticPreachersKid",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    id: "laundry",
    file: "/media/laundry.webp",
    alt: "Laundry room with a washer, dryer, and cabinets",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:EFTA00000424_-_Laundry_room_with_a_checkered_floor_white_cabinets_a_washing_machine_and_a_fabric_ironing_station.jpg",
    author: "Federal Bureau of Investigation",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
  },
]

const byId = new Map(stockPhotos.map((photo) => [photo.id, photo]))

/** Ordered pools. The slug picks one, then adjacent cards step to the next photo when they can. */
const POOLS: Record<string, string[]> = {
  "fence:pt-picket": ["picket-wood", "picket-white"],
  "fence:cedar-picket": ["picket-white", "picket-wood"],
  "fence:pt-privacy": ["privacy-boards", "privacy-mix"],
  "fence:cedar-privacy": ["privacy-mix", "privacy-boards"],
  fence: ["privacy-boards", "picket-wood"],
  "counters:quartz": ["quartz-waterfall", "quartz-island"],
  counters: ["quartz-waterfall", "quartz-island"],
  kitchen: ["kitchen"],
  "cabinets:doors": ["quartz-island", "quartz-waterfall"],
  "cabinets:reface": ["quartz-waterfall", "quartz-island"],
  cabinets: ["quartz-island", "quartz-waterfall"],
  vanity: ["vanity"],
  bathroom: ["vanity"],
  "flooring:lvp": ["plank-floor"],
  "flooring:laminate": ["plank-floor"],
  "flooring:engineered": ["plank-floor"],
  flooring: ["plank-floor"],
  painting: ["painter"],
  "gutters:vinyl": ["gutter", "house"],
  "gutters:aluminum": ["house", "gutter"],
  gutters: ["gutter", "house"],
  roofing: ["house"],
  "siding:vinyl": ["siding", "house"],
  "siding:fiber": ["house", "siding"],
  siding: ["siding", "house"],
  "windows:dh": ["window", "house"],
  "windows:slider": ["house", "window"],
  windows: ["window", "house"],
  "driveway:asphalt": ["asphalt"],
  patio: ["house"],
  shed: ["shed"],
  office: ["office"],
  laundry: ["laundry"],
}

export function photoPool(projectType: string, variant: string, floorMaterial?: string): StockPhoto[] {
  if (projectType === "flooring" && floorMaterial && !["lvp", "laminate", "engineered"].includes(floorMaterial)) {
    return []
  }
  const keys = [
    floorMaterial ? `${projectType}:${floorMaterial}` : "",
    variant ? `${projectType}:${variant}` : "",
    projectType,
  ].filter(Boolean)
  for (const key of keys) {
    const ids = POOLS[key]
    if (ids?.length) return ids.map((id) => byId.get(id)).filter((photo): photo is StockPhoto => Boolean(photo))
  }
  return []
}

export function stockPhotoById(id: string): StockPhoto | undefined {
  return byId.get(id)
}
