export interface Source {
  id: string
  name: string
  url: string
  /** Date printed on the page, or the revision date of a data sheet. */
  published: string
  /** Date this run fetched the page. */
  accessed: string
}

export const ACCESSED = "November 30, 2026"

export const sources: Source[] = [
  {
    id: "quikrete-1101",
    name: "QUIKRETE Concrete Mix No. 1101 data sheet",
    url: "https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf",
    published: "Revised October 2022",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-fence",
    name: "HomeGuide, wood fence cost",
    url: "https://homeguide.com/costs/wood-fence-cost",
    published: "December 22, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-concrete-patio",
    name: "HomeGuide, concrete patio cost",
    url: "https://homeguide.com/costs/concrete-patio-cost",
    published: "July 10, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-patio",
    name: "HomeGuide, patio cost",
    url: "https://homeguide.com/costs/patio-cost",
    published: "December 23, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-gravel",
    name: "HomeGuide, gravel driveway cost",
    url: "https://homeguide.com/costs/gravel-driveway-cost",
    published: "December 18, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-concrete",
    name: "HomeGuide, concrete cost per yard",
    url: "https://homeguide.com/costs/concrete-prices",
    published: "January 6, 2026",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-deck",
    name: "HomeGuide, cost to build a deck",
    url: "https://homeguide.com/costs/cost-to-build-a-deck",
    published: "February 10, 2026",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-cabinets",
    name: "HomeGuide, cabinets and countertops",
    url: "https://homeguide.com/costs/cost-to-replace-kitchen-cabinets-and-countertops",
    published: "September 19, 2023",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-flooring",
    name: "HomeGuide, flooring installation cost",
    url: "https://homeguide.com/costs/flooring-installation-cost",
    published: "February 5, 2026",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-lvp",
    name: "HomeGuide, luxury vinyl plank cost",
    url: "https://homeguide.com/costs/luxury-vinyl-flooring-cost",
    published: "June 3, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-drywall",
    name: "HomeGuide, drywall installation cost",
    url: "https://homeguide.com/costs/drywall-installation-cost",
    published: "September 8, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-asphalt",
    name: "HomeGuide, asphalt driveway cost",
    url: "https://homeguide.com/costs/asphalt-driveway-cost",
    published: "May 28, 2025",
    accessed: ACCESSED,
  },
  {
    id: "homeguide-paint",
    name: "HomeGuide, cost to paint a room",
    url: "https://homeguide.com/costs/cost-to-paint-a-room",
    published: "February 6, 2026",
    accessed: ACCESSED,
  },
  {
    id: "sw-superpaint",
    name: "Sherwin-Williams SuperPaint Interior Latex PDS",
    url: "https://www.sherwin-williams.com/document/PDS/en/035777051504/",
    published: "August 2026",
    accessed: ACCESSED,
  },
  {
    id: "sw-calculator",
    name: "Sherwin-Williams paint calculator FAQ",
    url: "https://www.sherwin-williams.com/en-us/color/color-tools/paint-calculator",
    published: "Page read November 30, 2026",
    accessed: ACCESSED,
  },
  {
    id: "usg-compound",
    name: "USG Sheetrock All Purpose joint compound, J1969",
    url: "https://www.usg.com/content/dam/USG/pdpmovedocuments/sheetrock-all-purpose-joint-compound-submittal-J1969.pdf",
    published: "Revised June 2022",
    accessed: ACCESSED,
  },
  {
    id: "versabond",
    name: "Custom VersaBond Professional Thin-Set Mortar, TDS-119",
    url: "https://www.custombuildingproducts.com/TDS/TDS-119.pdf",
    published: "Coverage chart on the data sheet",
    accessed: ACCESSED,
  },
  {
    id: "polyblend",
    name: "Custom Polyblend Sanded Grout, TDS-129",
    url: "https://www.custombuildingproducts.com/TDS/TDS-129.pdf",
    published: "Coverage chart on the data sheet",
    accessed: ACCESSED,
  },
  {
    id: "techniseal",
    name: "Techniseal RG+ polymeric sand data sheet",
    url: "https://techniseal.com/pub/media/catalog/product/pdf/t/d/tds_rg__ca_en.pdf",
    published: "Updated December 21, 2022",
    accessed: ACCESSED,
  },
  {
    id: "uf-mulch",
    name: "UF/IFAS Gardening Solutions, choosing and installing mulches",
    url: "https://gardeningsolutions.ifas.ufl.edu/care/planting/mulch/",
    published: "Page read November 30, 2026",
    accessed: ACCESSED,
  },
  {
    id: "portland-fence",
    name: "City of Portland, fence residential building permits",
    url: "https://www.portland.gov/ppd/residential-permitting/home-projects/fence-permits",
    published: "Page read November 30, 2026",
    accessed: ACCESSED,
  },
  {
    id: "nashville-fence",
    name: "Nashville.gov, I want to build a fence",
    url: "https://www.nashville.gov/departments/codes/construction-and-permits/building-permits-central/fence",
    published: "Page read November 30, 2026",
    accessed: ACCESSED,
  },
]

const byId = new Map(sources.map((source) => [source.id, source]))

export function sourceById(id: string): Source {
  const source = byId.get(id)
  if (!source) throw new Error(`Unknown source ${id}`)
  return source
}
