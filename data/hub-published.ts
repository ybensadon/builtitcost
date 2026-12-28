import type { Block } from "@/data/resources/types"

interface HubFaq {
  question: string
  answer: string
}

export const PUBLISHED_NOTE =
  "Ranges marked “published” are copied from the named source on the date shown. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote."

export const laundryBlocks: Block[] = [
  {
    type: "p",
    text: "HomeGuide puts a laundry room remodel at $1,500 to over $30,000, depending on scope. A minor remodel (paint, shelving, minor repairs, new appliances) is $1,500–$5,000. An average remodel, with new flooring and cabinets, is $5,000–$15,000. A major remodel with layout changes and high-end finishes is $15,000–$30,000+. [[homeguide-laundry-remodel]]",
  },
  { type: "h2", text: "Laundry room renovation cost by scope" },
  {
    type: "table",
    caption: "HomeGuide, laundry room remodel cost, page dated January 8, 2025, read December 14, 2026. Published ranges.",
    headers: ["Scope", "Published range", "What HomeGuide says it includes"],
    rows: [
      ["Minor remodel", "$1,500–$5,000", "Paint, shelving, minor repairs, new appliances"],
      ["Average remodel", "$5,000–$15,000", "The basics plus new flooring and cabinets"],
      ["Major remodel", "$15,000–$30,000+", "Layout changes, high-end finishes, smart appliances"],
    ],
  },
  { type: "h2", text: "Laundry room renovation cost by size" },
  {
    type: "p",
    text: "HomeGuide averages $140–$250 per square foot for a laundry remodel, and the total moves with room size. [[homeguide-laundry-remodel]]",
  },
  {
    type: "table",
    caption: "HomeGuide, laundry room remodel cost, January 8, 2025, read December 14, 2026. Published averages.",
    headers: ["Room", "Size", "Published average remodel cost"],
    rows: [
      ["Closet or small laundry room", "10–30 sq ft", "$1,400–$7,500"],
      ["Average laundry room", "35–60 sq ft", "$5,000–$15,000"],
      ["Large laundry room", "60–80 sq ft", "$8,500–$20,000"],
      ["Extra-large laundry room", "80+ sq ft", "$11,000–$30,000+"],
    ],
  },
  {
    type: "note",
    text: "Worked example, arithmetic on the published rates, not a quote: an 8×9 ft laundry room is 72 sq ft. At $140–$250 per sq ft that is $10,080–$18,000, which sits inside HomeGuide’s $8,500–$20,000 row for a large laundry room.",
  },
  { type: "h2", text: "What each upgrade adds" },
  {
    type: "table",
    caption: "HomeGuide, laundry room remodel cost, read December 14, 2026. Published ranges.",
    headers: ["Item", "Published cost"],
    rows: [
      ["Cabinets", "$300–$2,000"],
      ["Open shelving", "$100–$500"],
      ["Utility sink, installed", "$330–$1,350"],
      ["Flooring (HomeGuide laundry page)", "$4–$15 per sq ft"],
      ["Paint", "$150–$300"],
      ["Light fixture", "$100–$700 each"],
      ["Countertop, installed", "$50–$150 per sq ft"],
      ["GFCI outlet", "$150–$350 each"],
      ["Dedicated 220-volt circuit", "$250–$800"],
      ["Moving the washer hookups", "$500–$2,000"],
      ["Demolition and disposal (full remodel)", "$500–$1,500"],
      ["New washer and dryer set", "$1,000–$2,300"],
    ],
  },
  {
    type: "p",
    text: "Flooring is the line you can price most closely. On HomeGuide’s flooring installation guide, luxury vinyl plank is $4–$16 per square foot installed, vinyl sheet is $2–$7, and tile is $10–$50. For a 72 sq ft laundry room that is arithmetic of $288–$1,152 for LVP, $144–$504 for vinyl sheet, and $720–$3,600 for tile. Pick your floor and your ZIP in the [[hub:flooring-cost|flooring cost estimator]] for local labor. Paint for the same room is on [[hub:interior-painting-cost]].",
  },
  { type: "h2", text: "Adding a laundry room versus renovating one" },
  {
    type: "p",
    text: "This page prices a laundry room that already exists. Moving or adding one means plumbing and electrical work. HomeGuide lists plumbers at $75–$150 per hour and electricians at $50–$130 per hour, and says you may need a permit when you change plumbing or electrical systems, so ask your building department before you start. The sources this site uses do not publish a price for building a new laundry room from scratch, so this page does not give one. For adding floor area, start from [[hub:room-addition-cost]]. For a laundry in a basement, see [[hub:basement-finishing-cost]]. Count tile with the [[tool:tile-flooring-calculator|tile flooring calculator]] and paint with the [[tool:paint-calculator|paint calculator]]. Floor comparisons are on [[guide:lvp-vs-laminate-vs-hardwood]].",
  },
  { type: "note", text: PUBLISHED_NOTE },
]

export const laundryFaqs: HubFaq[] = [
  {
    question: "How much does a laundry room renovation cost?",
    answer: "HomeGuide’s page lists $1,500–$5,000 for a minor remodel, $5,000–$15,000 on average, and $15,000–$30,000+ for a major one, or $140–$250 per square foot. Page dated January 8, 2025, read December 14, 2026.",
  },
  {
    question: "How much does it cost to renovate a small laundry room?",
    answer: "For a closet or small laundry room of 10–30 sq ft, HomeGuide lists $1,400–$7,500.",
  },
  {
    question: "Does a laundry room renovation include the washer and dryer?",
    answer: "HomeGuide counts new appliances in a minor remodel and prices a washer and dryer set separately at $1,000–$2,300. The materials list on this page leaves appliances out.",
  },
  {
    question: "Do I need a permit for a laundry room remodel?",
    answer: "You may if you change plumbing or electrical. Check with your local building department. HomeGuide’s laundry page, read December 14, 2026, says the same.",
  },
  {
    question: "How long does a laundry room remodel take?",
    answer: "HomeGuide says 1 to 4+ weeks, depending on the changes, material availability, and contractor schedules.",
  },
  {
    question: "What does a laundry room addition cost?",
    answer: "Adding a room is a different job from renovating one. The sources used here do not publish a price for it, so this page gives none. See room addition cost for adding floor area.",
  },
]

export const slabBlocks: Block[] = [
  {
    type: "p",
    text: "HomeGuide puts a concrete slab at $6–$12 per square foot installed, or $5,400–$10,800 for a 30×30 ft slab. Materials are $3–$7 per square foot and labor is $3–$5. Most slabs are 4 to 6 inches thick. [[homeguide-concrete-slab]]",
  },
  { type: "h2", text: "Concrete slab cost per square foot, by thickness" },
  {
    type: "table",
    caption: "HomeGuide, concrete slab cost, February 3, 2026, read December 14, 2026. A 4-inch slab covers about 81 square feet per cubic yard on that page. Published ranges.",
    headers: ["Thickness", "Published installed cost per sq ft"],
    rows: [
      ["2 in", "$4–$6"],
      ["4 in", "$6–$8"],
      ["6 in", "$8–$10"],
      ["8 in", "$10–$12"],
    ],
  },
  { type: "h2", text: "Concrete slab cost by size" },
  {
    type: "table",
    caption: "HomeGuide size table, $6–$12 per sq ft, February 3, 2026, read December 14, 2026. Published totals.",
    headers: ["Slab", "Sq ft", "Installed"],
    rows: [
      ["10×10", "100", "$600–$1,200"],
      ["12×12", "144", "$860–$1,700"],
      ["20×20", "400", "$2,400–$4,800"],
      ["20×30", "600", "$3,600–$7,200"],
      ["30×30", "900", "$5,400–$10,800"],
      ["40×40", "1,600", "$9,600–$19,200"],
    ],
  },
  {
    type: "p",
    text: "The rows below multiply the square footage by the per-square-foot range shown. Arithmetic on the published rates, not a quote, and not HomeGuide totals.",
  },
  {
    type: "table",
    caption: "Arithmetic on HomeGuide’s $6–$12 and 4-inch $6–$8 rates. Not a price HomeGuide printed.",
    headers: ["Slab", "Sq ft", "At $6–$12 (all thicknesses)", "At $6–$8 (4 in)"],
    rows: [
      ["12×24", "288", "$1,728–$3,456", "$1,728–$2,304"],
      ["15×30", "450", "$2,700–$5,400", "$2,700–$3,600"],
      ["40×60", "2,400", "$14,400–$28,800", "$14,400–$19,200"],
      ["50×60", "3,000", "$18,000–$36,000", "$18,000–$24,000"],
      ["50×80", "4,000", "$24,000–$48,000", "$24,000–$32,000"],
    ],
  },
  {
    type: "p",
    text: "A 40×60 slab at 4 inches is 2,400 sq ft, or about 30 cubic yards before waste (2,400 ÷ 81 = 29.6). Large slabs cost less per square foot than the top of the range in practice, but no source here quantifies it, so the table does not discount. Yards are on [[guide:concrete-cost-per-yard]]. Count them in the [[tool:concrete-slab|concrete slab calculator]].",
  },
  { type: "h2", text: "Concrete slab cost by use" },
  {
    type: "table",
    caption: "HomeGuide, concrete slab cost, February 3, 2026, read December 14, 2026. Published installed totals.",
    headers: ["Use", "Size HomeGuide uses", "Published installed"],
    rows: [
      ["Shed foundation", "100–400 sq ft", "$600–$4,800. Gravel, blocks, and piers are on [[guide:shed-foundation-cost|shed foundation cost]]"],
      ["Patio", "200–400 sq ft", "$1,000–$6,000"],
      ["Garage floor (2-car)", "400–576 sq ft", "$2,400–$6,900"],
      ["Concrete driveway", "400–800 sq ft", "$2,400–$13,000"],
      ["RV pad", "200–700 sq ft", "$1,200–$8,400"],
      ["Foundation", "800–2,400 sq ft", "$4,000–$33,600"],
    ],
  },
  {
    type: "p",
    text: "Finishes cost extra. HomeGuide lists stamped concrete at $8–$19 per sq ft installed, sealing at $1–$3, and a gravel base at $1–$3 per sq ft. Patio finishes are on [[guide:concrete-patio-cost]]. A shed on this slab, or on gravel, blocks, or pavers instead, is on [[guide:shed-foundation-cost|shed foundation cost]]. Drives are on [[guide:concrete-vs-asphalt-driveway|asphalt vs concrete driveway]] and [[hub:driveway-cost]]. Footings are a different count: the [[tool:concrete-footing|concrete footing calculator]].",
  },
  { type: "note", text: PUBLISHED_NOTE },
]

export const slabFaqs: HubFaq[] = [
  {
    question: "How much does a concrete slab cost per square foot?",
    answer: "$6–$12 installed on HomeGuide’s February 3, 2026 page, read December 14, 2026. By thickness it is $6–$8 at 4 inches and $8–$10 at 6 inches.",
  },
  {
    question: "How much does a 4-inch concrete slab cost per square foot?",
    answer: "$6–$8 installed on that page.",
  },
  {
    question: "How much does a 40×60 concrete slab cost?",
    answer: "HomeGuide’s size table stops at 40×40 ($9,600–$19,200). A 40×60 is 2,400 sq ft. At $6–$12 that is $14,400–$28,800, and at the 4-inch rate of $6–$8 it is $14,400–$19,200. These totals are arithmetic on the published rates, not a quote.",
  },
  {
    question: "How much does it cost to pour a concrete slab yourself?",
    answer: "The concrete only. Truck price for yards is on the concrete cost per yard guide (HomeGuide, January 6, 2026). The materials list below prices bags or ready-mix, gravel, mesh, and forms.",
  },
  {
    question: "What drives the price of a concrete slab?",
    answer: "Thickness, reinforcement, base, finish, access, and grading ($0.40–$2.00 per sq ft to level or regrade, on the February 3, 2026 slab page). Labor is 40–50% of the total on that page.",
  },
  {
    question: "How long before I can use a new concrete slab?",
    answer: "HomeGuide’s slab page says 1 to 2 days to walk on, 1 to 2 weeks before driving, and fully cured after 28 to 48 days. The patio guide says 24–48 hours. The two pages differ, so ask the installer.",
  },
]

export const retainingBlocks: Block[] = [
  {
    type: "p",
    text: "Published guides put a residential retaining wall at about $15–$65 per square foot of wall face, installed. HomeGuide (January 16, 2026) says $35–$65 including materials and professional labor. Fixr (January 31, 2025) says an average of $15–$45, and $10–$75 overall. For a whole job, Angi’s 2026 guide gives a $6,109 national average from 2,556 Angi Pro projects, with most homeowners paying $3,192–$9,235. Wall face is length times height. The material-by-material guide is [[guide:retaining-wall-cost-by-material|retaining wall cost by material]]. [[homeguide-retaining]] [[fixr-retaining]] [[angi-retaining]]",
  },
  { type: "h2", text: "Retaining wall cost per square foot, by material" },
  {
    type: "p",
    text: "Installed cost per square foot of wall face. These figures are already on the material guide. Angi and Fixr were read December 5, 2026, and were not re-read on December 14.",
  },
  {
    type: "table",
    caption: "Installed cost per sq ft of wall face. Sources read December 5, 2026. Published ranges. The full table, including where a site prints two figures, is on the material guide.",
    headers: ["Material", "HomeGuide", "Angi", "Fixr"],
    rows: [
      ["Interlocking (segmental) concrete block", "$15–$35 (concrete page); $15–$40 as concrete block wall (general page)", "$15–$35", "$15–$35 segmental"],
      ["Cinder block (CMU)", "$20–$35", "not listed", "$10–$15"],
      ["Large precast block (Redi-Rock type)", "$20–$45", "$20–$45", "Redi-Rock $25–$40"],
      ["Poured concrete", "$20–$45", "$20–$45", "$30–$40"],
      ["Natural stone", "$20–$95 (general); $10–$85 (stone page)", "$20–$100", "$20–$100"],
      ["Brick veneer on block or concrete", "$30–$60 (general); $35–$65 (brick page)", "$20–$25", "$20–$25"],
      ["Timber", "$15–$30 (general); $15–$40 (timber page)", "$15–$30", "$15–$30"],
      ["Gabion", "$10–$40", "$10–$40", "$10–$40"],
    ],
  },
  {
    type: "p",
    text: "Agreement is closest on gabion and interlocking block. The biggest gaps are brick and railroad ties. Railroad ties are $25–$30 per square foot on Angi, $10–$15 on Fixr. HomeGuide’s timber page lists railroad ties at $15–$30. [[homeguide-retaining-timber]] [[angi-retaining]] [[fixr-retaining]]",
  },
  { type: "h2", text: "Retaining wall cost by size" },
  {
    type: "table",
    caption: "Published totals from each site’s size table, read December 5, 2026.",
    headers: ["Wall", "Published total", "Source"],
    rows: [
      ["2 ft tall × 50 ft long", "$3,500–$6,500 (HomeGuide); $2,000–$6,000 (Fixr)", "each site’s size table"],
      ["4 ft tall × 50 ft long", "$7,000–$13,000 (HomeGuide); $4,000–$10,000 (Fixr)", "each site’s size table"],
      ["4 ft tall × 25 ft long", "$3,500–$6,500 (HomeGuide); $2,000–$6,000 (Fixr)", "each site’s size table"],
      ["4 ft tall × 40 ft long, concrete", "$3,200–$9,600, average $6,400", "Angi concrete guide, October 29, 2026"],
      ["3 ft tall × 50 ft long, timber", "$3,000–$6,000", "HomeGuide timber guide, March 30, 2026"],
      ["3 ft tall × 25 ft long, timber", "$1,500–$3,000", "same table"],
    ],
  },
  {
    type: "note",
    text: "Arithmetic, not a price either site printed: a 3 ft × 50 ft wall is 150 sq ft. Times HomeGuide’s $35–$65 that is $5,250–$9,750. Times Fixr’s $15–$45 that is $2,250–$6,750.",
  },
  { type: "h2", text: "How much does a short or low retaining wall cost?" },
  {
    type: "p",
    text: "HomeGuide says most retaining wall contractors have a $1,500–$3,000 project minimum. On a short wall that minimum can matter more than the per-square-foot rate. Arithmetic on HomeGuide’s $35–$65 per sq ft: a 10 ft long, 2 ft high wall is 20 sq ft, or $700–$1,300; a 10 ft long, 3 ft high wall is 30 sq ft, or $1,050–$1,950. The first is below a $1,500 minimum entirely and the second straddles it, so ask for the minimum in writing before you compare quotes. [[homeguide-retaining]]",
  },
  {
    type: "p",
    text: "For tall walls, the published tables here stop at about 6 feet. Angi’s per-linear-foot range for walls 2 to 6 feet tall is $40–$360. Past 4 feet, HomeGuide, Angi, Fixr, and Redi-Rock all point to an engineer, and a wall holding a slope, a driveway, or a building needs an engineered design at any height. This page does not give a price for a 10-foot wall because none of the sources do.",
  },
  { type: "h2", text: "Cost per linear foot" },
  {
    type: "p",
    text: "Per-foot prices only make sense with a height. HomeGuide’s concrete guide gives $45–$210 per linear foot for a 3 to 6 foot concrete block wall. Angi gives $40–$360 per linear foot for walls 2 to 6 feet tall, with a 2 foot wall at $40–$200 and a 6 foot wall up to $360 or more. The material guide has the per-material rows. [[homeguide-retaining-concrete]] [[angi-retaining]]",
  },
  { type: "h2", text: "What pushes the price up" },
  {
    type: "ul",
    items: [
      "Height. Area is length times height. Details are on [[guide:retaining-wall-cost-by-material]].",
      "Drainage. A French drain is $10–$85+ per linear foot on HomeGuide’s general guide.",
      "Footings and rebar. Footings are $18–$55 per linear foot on HomeGuide. Volume for a footing you already sized is the [[tool:concrete-footing|concrete footing calculator]].",
      "Excavation and soil. Rocky or clay soil can raise labor up to 50%, on HomeGuide.",
      "Slope and access. The material guide lists the published multipliers.",
      "Delivery and fill. The same guide lists the published truckload ranges.",
      "Contractor minimums. HomeGuide’s $1,500–$3,000 project minimum.",
    ],
  },
  { type: "h2", text: "Permits and engineers" },
  {
    type: "p",
    text: "The 2021 IRC R105.2 exempts retaining walls not over 4 feet, measured from the bottom of the footing to the top of the wall, unless they support a surcharge. Many cities use a different line. Call the building department before you dig. The longer version is on [[guide:permit-basics]], on [[guide:retaining-wall-cost-by-material]], and on [[guide:retaining-wall-permit-guide|the retaining wall permit guide]].",
  },
  { type: "note", text: PUBLISHED_NOTE },
]

export const retainingFaqs: HubFaq[] = [
  {
    question: "How much does a retaining wall cost per square foot?",
    answer: "It depends on the guide and the material. HomeGuide, January 16, 2026, says $35–$65 per square foot of wall face, materials and labor included. Fixr, January 31, 2025, says an average of $15–$45 and an overall span of $10–$75. Measure the face: length times height. The side-by-side by material is on this page and, in more detail, on the retaining wall cost by material guide.",
  },
  {
    question: "How much does a retaining wall cost per foot?",
    answer: "Per linear foot it depends on height. HomeGuide’s concrete guide gives $45–$210 for walls 3 to 6 feet tall. Angi gives $40–$360 for 2 to 6 feet.",
  },
  {
    question: "What is the average cost of a retaining wall?",
    answer: "Angi’s 2026 guide gives a $6,109 national average from 2,556 Angi Pro projects, with most homeowners paying $3,192–$9,235. Fixr’s example, a 25 ft by 4 ft concrete block wall with a reinforced footing, is $5,463 in a $3,500–$10,000 range. Those Angi and Fixr figures were read December 5, 2026.",
  },
  {
    question: "How much does a railroad tie retaining wall cost?",
    answer: "Railroad ties are $25–$30 per square foot on Angi and $10–$15 on Fixr. HomeGuide’s timber page lists railroad ties at $15–$30 per square foot.",
  },
  {
    question: "Are retaining walls expensive?",
    answer: "They are priced by wall face, so height drives the total. Sources put a 4 ft × 50 ft wall at $4,000–$13,000 depending on the guide. Many contractors have a $1,500–$3,000 minimum.",
  },
  {
    question: "Do I need a permit or an engineer for a retaining wall?",
    answer: "Often, once a wall passes about 4 feet. The 2021 IRC lists retaining walls not over 4 feet as exempt from a permit, measured from the bottom of the footing to the top, unless they support a surcharge. Cities change this. Call your building department before you dig.",
  },
]
