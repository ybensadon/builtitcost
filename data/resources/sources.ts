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
  {
    id: "homeguide-egress",
    name: "HomeGuide, egress window installation cost",
    url: "https://homeguide.com/costs/egress-window-installation-cost",
    published: "October 22, 2025",
    accessed: "December 3, 2026",
  },
  {
    id: "homeguide-window",
    name: "HomeGuide, window replacement cost",
    url: "https://homeguide.com/costs/window-replacement-cost",
    published: "February 5, 2026",
    accessed: "December 3, 2026",
  },
  {
    id: "boulder-egress",
    name: "Boulder County, B10 Emergency Escape and Rescue Openings (2021 IRC R310)",
    url: "https://bouldercounty.gov/property-and-land/land-use/building/building-publications/b10-emergency-escape-and-rescue-openings/",
    published: "Undated county publication citing the 2021 IRC",
    accessed: "December 3, 2026",
  },
  {
    id: "shape-egress-well",
    name: "Shape Products, galvanized steel egress window well specifications",
    url: "https://shapeproducts.com/window-wells/steel-galvanized-well/",
    published: "Undated manufacturer page",
    accessed: "December 3, 2026",
  },
  {
    id: "aag-ladder",
    name: "Adjust-A-Grate, window well ladder",
    url: "https://grate.com/shop/window-well-ladder",
    published: "Manufacturer list price; price changes",
    accessed: "December 3, 2026",
  },
  {
    id: "aag-shop",
    name: "Adjust-A-Grate, products and list prices",
    url: "https://grate.com/shop/",
    published: "Manufacturer list prices; prices change",
    accessed: "December 3, 2026",
  },
  {
    id: "maplewood-fees-2026",
    name: "City of Maplewood, Minnesota, 2026 fee schedule",
    url: "https://maplewoodmn.gov/DocumentCenter/View/31719/Community-Development-Fee-Schedule-PDF",
    published: "2026 fee schedule",
    accessed: "December 3, 2026",
  },
  {
    id: "harrison-fees-2026",
    name: "Village of Harrison, Wisconsin, fee and penalty schedule",
    url: "https://www.harrison.wi.gov/DocumentCenter/View/512/Fee-and-Penalty-Schedule",
    published: "2026 amounts",
    accessed: "December 3, 2026",
  },
  {
    id: "salina-fees-2026",
    name: "City of Salina, Kansas, comprehensive fee schedule",
    url: "https://www.salina-ks.gov/media/Finance/Comprehensive%20Fee%20Schedule/2026%20Comprehensive%20Fee%20Schedule%20Final%20Corrected%207-8-26.pdf",
    published: "Effective January 1, 2026",
    accessed: "December 3, 2026",
  },
  {
    id: "crete-permit",
    name: "City of Crete, Nebraska, residential building permit application",
    url: "https://www.crete.ne.gov/vimages/shared/vnews/stories/5a0a183d01054/Building_Residential_permit_June2026a.pdf",
    published: "Form file dated June 2026",
    accessed: "December 3, 2026",
  },
  {
    id: "bls-oews-laborers",
    name: "BLS OEWS profile, construction laborers, May 2025 national wages",
    url: "https://data.bls.gov/oesprofile/?major_group=470000&measure=04&occupation=472061",
    published: "May 2025 estimates",
    accessed: "December 3, 2026",
  },
  {
    id: "bls-oews-cement",
    name: "BLS OEWS profile, cement masons and concrete finishers, May 2025 national wages",
    url: "https://data.bls.gov/oesprofile/?major_group=470000&measure=04&occupation=472051",
    published: "May 2025 estimates",
    accessed: "December 3, 2026",
  },
  {
    id: "bls-oews-carpenters",
    name: "BLS OEWS profile, carpenters, May 2025 national wages",
    url: "https://data.bls.gov/oesprofile/?major_group=470000&measure=04&occupation=472031",
    published: "May 2025 estimates",
    accessed: "December 3, 2026",
  },
  {
    id: "bls-oews-operators",
    name: "BLS OEWS profile, operating engineers and other construction equipment operators, May 2025 national wages",
    url: "https://data.bls.gov/oesprofile/?major_group=470000&measure=04&occupation=472073",
    published: "May 2025 estimates",
    accessed: "December 3, 2026",
  },
  {
    id: "homeguide-countertops",
    name: "HomeGuide, countertop installation and replacement costs",
    url: "https://homeguide.com/costs/countertop-installation-and-replacement-costs",
    published: "November 28, 2023",
    accessed: "December 3, 2026",
  },
  {
    id: "homeguide-quartz",
    name: "HomeGuide, quartz countertop pros and cons",
    url: "https://homeguide.com/costs/quartz-countertop-pros-and-cons",
    published: "March 27, 2026",
    accessed: "December 3, 2026",
  },
  {
    id: "ikea-countertops",
    name: "IKEA US, kitchen countertops (list prices)",
    url: "https://www.ikea.com/us/en/cat/countertops-24264/",
    published: "Retail list prices; prices change",
    accessed: "December 3, 2026",
  },
  {
    id: "ikea-ekbacken",
    name: "IKEA US, EKBACKEN countertop, 74 x 1 1/8 in",
    url: "https://www.ikea.com/us/en/p/ekbacken-countertop-white-marble-effect-laminate-10609035/",
    published: "Retail listing; price changes",
    accessed: "December 3, 2026",
  },
  {
    id: "ikea-karlby-oak",
    name: "IKEA US, KARLBY countertop, oak veneer, 74 x 1 1/2 in",
    url: "https://www.ikea.com/us/en/p/karlby-countertop-oak-veneer-70335207/",
    published: "Retail listing; price changes",
    accessed: "December 3, 2026",
  },
  {
    id: "ikea-karlby-walnut",
    name: "IKEA US, KARLBY countertop, walnut veneer, 98 x 1 1/2 in",
    url: "https://www.ikea.com/us/en/p/karlby-countertop-walnut-veneer-70335212/",
    published: "Retail listing; price changes",
    accessed: "December 3, 2026",
  },
  {
    id: "ikea-saljan",
    name: "IKEA US, SÄLJAN countertop, 74 x 1 1/2 in",
    url: "https://www.ikea.com/us/en/p/saeljan-countertop-oak-effect-laminate-80439214/",
    published: "Retail listing; price changes",
    accessed: "December 3, 2026",
  },
]

const byId = new Map(sources.map((source) => [source.id, source]))

export function sourceById(id: string): Source {
  const source = byId.get(id)
  if (!source) throw new Error(`Unknown source ${id}`)
  return source
}
