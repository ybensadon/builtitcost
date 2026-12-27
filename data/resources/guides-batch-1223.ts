import type { Block, Faq, GuideDef } from "@/data/resources/types"

/**
 * BuildItCost search-validated batch, December 23, 2026: six sample jobs, four quote guides, and two guides.
 * Every dollar figure is a published range from a cited source, a BuildItCost estimator result, or the
 * BuildItCost price file (November 2026). Calculated figures are labeled as AI-assisted planning estimates.
 */

const UPDATED = "December 23, 2026"
const FILE = "BuildItCost price file, November 2026, national"
const NOTE_FILE =
  "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates, including the materials list, the labor range, the labor and materials shares, and the estimator totals, is an AI-assisted planning estimate, not a quote."

const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
const pct = (a: number, b: number) => Math.round((100 * a) / b) + "%"

type Tier3 = [string, string, string]

interface SampleJob {
  slug: string
  title: string
  description: string
  dek: string
  projectTypes: GuideDef["projectTypes"]
  toolSlugs: string[]
  related: string[]
  sources: string[]
  intro: Block[]
  answerHeading: string
  answer: Block[]
  splitIntro: string
  splitCaption: string
  splitRowNames?: string[]
  splitHeaders?: string[]
  /** materials, labor low, labor high for budget, mid-range, premium */
  tiers: [[number, number, number], [number, number, number], [number, number, number]]
  splitAfter: Block[]
  materialsIntro: string
  materialsCaption: string
  materialsHeaders?: string[]
  materials: [string, ...Tier3][]
  materialsAfter: Block[]
  drivers: string[]
  driversAfter?: Block[]
  omissionsCaption: string
  omissionsHeaders: string[]
  omissions: string[][]
  omissionsAfter: Block[]
  writing: string[]
  faq: Faq[]
  note?: string
}

function splitTable(job: SampleJob): Block {
  const rows: string[][] = []
  const names = job.splitRowNames ?? ["Budget", "Mid-range", "Premium"]
  job.tiers.forEach(([m, lo, hi], i) => {
    rows.push([
      names[i],
      money(m),
      money(lo) + "–" + money(hi),
      money(Math.round((m + lo) * 100) / 100) + "–" + money(Math.round((m + hi) * 100) / 100),
      pct(lo, m + lo) + "–" + pct(hi, m + hi),
    ])
  })
  return {
    type: "table",
    caption: job.splitCaption,
    headers: job.splitHeaders ?? ["Tier", "Materials", "Labor range", "Materials plus labor", "Labor share of the total"],
    rows,
  }
}

function sampleJob(job: SampleJob): GuideDef {
  return {
    slug: job.slug,
    title: job.title,
    description: job.description,
    dek: job.dek,
    updated: UPDATED,
    projectTypes: job.projectTypes,
    toolSlugs: job.toolSlugs,
    related: job.related,
    sources: job.sources,
    faq: job.faq,
    blocks: [
      ...job.intro,
      { type: "h2", text: job.answerHeading },
      ...job.answer,
      { type: "h2", text: "Labor versus materials" },
      { type: "p", text: job.splitIntro },
      splitTable(job),
      ...job.splitAfter,
      { type: "h2", text: "Materials list, line by line" },
      { type: "p", text: job.materialsIntro },
      {
        type: "table",
        caption: job.materialsCaption,
        headers: job.materialsHeaders ?? ["Line", "Budget", "Mid-range", "Premium"],
        rows: job.materials,
      },
      ...job.materialsAfter,
      { type: "h2", text: "Top price drivers" },
      { type: "ul", items: job.drivers },
      ...(job.driversAfter ?? []),
      { type: "h2", text: "Common extras contractors leave off quotes" },
      { type: "table", caption: job.omissionsCaption, headers: job.omissionsHeaders, rows: job.omissions },
      ...job.omissionsAfter,
      { type: "h2", text: "Put these in writing" },
      { type: "ul", items: job.writing },
      { type: "note", text: job.note ?? NOTE_FILE },
    ],
  }
}

const kitchen = sampleJob({
  slug: "10x10-kitchen-remodel-cost",
  title: "10x10 kitchen remodel cost",
  description:
    "Sample job: a 10x10 kitchen remodel, line by line, with the materials list, labor split, price drivers, and the extras that quotes leave out.",
  dek: "One realistic kitchen, priced line by line: a 10×10 ft kitchen, 100 sq ft, with new stock or semi-custom cabinets, a quartz countertop, a tile backsplash, a new sink and faucet, and the same layout. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["kitchen"],
  toolSlugs: ["kitchen-remodel-cost-calculator", "countertop-calculator"],
  related: ["kitchen-remodel-cost-breakdown", "countertop-cost-by-material", "cabinet-refacing-vs-new-doors", "how-to-read-a-quote"],
  sources: ["homeguide-kitchen", "angi-kitchen", "homeguide-countertops", "homeguide-quartz", "bls-oews-carpenters", "bls-oews-plumbers", "bls-oews-electricians"],
  intro: [
    {
      type: "p",
      text: "A 10×10 kitchen is 100 sq ft. HomeGuide's December 31, 2025 kitchen guide prices a 100 sq ft kitchen at $6,000–$15,000 for a small or partial remodel, $15,000–$25,000 for an average full remodel, and $25,000–$35,000 for a high-end one. Angi's September 4, 2026 guide puts a 100 sq ft kitchen at $7,500–$25,000. This page takes one version of that kitchen and shows where the money goes. The scope comparison across sources is on [[guide:kitchen-remodel-cost-breakdown]]. [[homeguide-kitchen]] [[angi-kitchen]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "New cabinets: 17 lin ft of base cabinets and 12 lin ft of wall cabinets, the run BuildItCost's kitchen recipe gives a 10×10 kitchen, plus pulls.",
        "A quartz countertop of 38.56 sq ft as ordered, which is about 25 inches deep along the base run with 8% waste.",
        "A tile backsplash, 25.5 sq ft net along the base run, with thinset and grout.",
        "New flooring, a new sink and faucet with supplies and trap, and paint for the walls, ceiling, and trim.",
        "The same layout: no wall removed, and no plumbing or gas moved. Appliances are not in the materials list.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 10×10 ft kitchen already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:kitchen-remodel-cost|the kitchen remodel cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's kitchen estimate for a 10×10 ft kitchen lists materials from the " + FILE + ", before sales tax and delivery, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost kitchen estimate, 10×10 ft (100 sq ft), materials and labor, national",
  tiers: [
    [7167.79, 7500, 11500],
    [14575.37, 12500, 18500],
    [28027.5, 21000, 33000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $14,575.37 and labor is $12,500–$18,500, so labor is 46%–56% of the combined total. The published labor shares are lower: Angi says labor is typically 25% of a kitchen remodel total, and HomeGuide says $2,300–$7,500, typically at least 15%, with installation and labor at 15% of its budget table. The difference matters when you compare a bid: ask for labor as its own line, then compare that line with both figures. The Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters, $30.67 for plumbers, and $30.38 for electricians. Those are wages, not contractor billing rates. [[angi-kitchen]] [[homeguide-kitchen]] [[bls-oews-carpenters]] [[bls-oews-plumbers]] [[bls-oews-electricians]]",
    },
    {
      type: "p",
      text: "The mid-range combined total, $27,075.37–$33,075.37, is above HomeGuide's $15,000–$25,000 average full remodel for 100 sq ft. Part of the gap is in the materials: the mid-range list prices semi-custom cabinets and a standard-color quartz top, and it includes flooring. Treat the published ranges as the check on a quote, and the list below as the count of what is being bought.",
    },
  ],
  materialsIntro:
    "This is BuildItCost's kitchen materials recipe for a 10×10 ft kitchen, priced from the " + FILE + ". Waste is included, and packaged items are rounded up to full boxes, rolls, or gallons.",
  materialsCaption: "Materials for a 10×10 ft kitchen remodel. " + FILE + ".",
  materials: [
    ["Base cabinets: 17 lin ft (stock melamine / semi-custom shaker / custom)", "$3,145", "$5,865", "$11,730"],
    ["Wall cabinets: 12 lin ft", "$1,740", "$3,060", "$5,880"],
    ["Pulls: 34", "$136", "$306", "$748"],
    ["Countertop: 38.56 sq ft (laminate / standard-color quartz / quartzite or high-end quartz)", "$1,233.79", "$3,007.37", "$4,819.50"],
    ["Backsplash tile: 3 boxes, 30 sq ft", "$135", "$330", "$720"],
    ["Backsplash thinset and grout: 1 bag each", "$34", "$50", "$96"],
    ["Flooring: LVP at budget, engineered wood at mid-range, porcelain tile at premium, with underlayment or setting materials", "$358", "$1,065", "$2,146"],
    ["Sink", "$120", "$320", "$780"],
    ["Faucet, supply lines, and trap", "$118", "$288", "$680"],
    ["Paint, primer, and trim enamel", "$148", "$284", "$428"],
    ["Materials total", "$7,167.79", "$14,575.37", "$28,027.50"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Cabinets are the largest line at every tier: $4,885 of $7,167.79 at budget, $8,925 of $14,575.37 at mid-range, and $17,610 of $28,027.50 at premium, before pulls. HomeGuide prices replacing cabinets at $4,500–$15,000, and Angi prices cabinetry at $2,000–$28,000 with stock cabinets at $100–$300 per linear foot. For the countertop, HomeGuide's March 2026 table lists quartz at $50–$150 per sq ft installed, and its 2023 table at $50–$200. Count your own counter in the [[tool:countertop-calculator|countertop calculator]], and add labor, permits, and a contingency to a materials list with the [[tool:kitchen-remodel-cost-calculator|kitchen remodel cost calculator]]. [[homeguide-kitchen]] [[angi-kitchen]] [[homeguide-quartz]] [[homeguide-countertops]]",
    },
  ],
  drivers: [
    "Cabinet tier. In the list above, base and wall cabinets go from $4,885 at budget to $8,925 at mid-range and $17,610 at premium. Angi says cabinets can be 40% or more of a kitchen budget, and HomeGuide's budget table gives cabinets and shelving 25%. [[angi-kitchen]] [[homeguide-kitchen]]",
    "Countertop grade. The countertop line goes from $1,233.79 for laminate to $3,007.37 for standard-color quartz and $4,819.50 for quartzite or high-end quartz. HomeGuide prices countertops at $1,500–$6,000 for a kitchen, and lists sink cutouts at $100–$300 and upgraded edge profiles at $10–$60 per lin ft. [[homeguide-kitchen]] [[homeguide-countertops]]",
    "Plumbing, electrical, or layout moves. HomeGuide prices new pipes at $450–$1,800 per fixture and a gas line at $350–$2,000. It puts a high-end or complete remodel, with layout changes and moved plumbing, electrical, or gas, at $250–$350 per sq ft, against $150–$250 for an average full remodel in the same layout. Removing a non-load-bearing wall is $500–$2,000, and a load-bearing wall $4,000–$15,000 plus a structural engineer at $1,900–$3,700+. [[homeguide-kitchen]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a kitchen remodel quote",
  omissionsHeaders: ["Line", "HomeGuide", "Angi"],
  omissions: [
    ["Appliance installation", "Matching package of dishwasher, microwave, range, and refrigerator $2,500–$6,800 installed", "$125–$300 to install an appliance"],
    ["Cabinet hardware", "$6–$60 per handle", "Under $100 to above $10,000 in all"],
    ["Demolition", "$500–$2,500, or $5.00–$12.50 per sq ft", "Not priced"],
    ["Permits", "$500–$1,500; most contractor bids include permit fees", "$460–$2,770"],
    ["Design", "Designer $450–$1,500 or $50–$200 an hour", "Designer $100–$500 an hour or $5–$17 per sq ft"],
    ["Sink and faucet", "Sink $330–$1,300 installed; faucet $200–$600", "Sink $420 average; faucet $260"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Appliances are not in the materials list above, so appliance hookup is easy to miss when a quote is compared with it. Cabinet hardware is in the list, at $136–$748, but a quote may price it separately or leave it to the homeowner. Ask each bidder to say in writing whether appliance installation, hardware, demolition, haul-away, and the permit are included. Then compare the total on the [[tool:quote-checker|quote checker]]. What to check on a kitchen bid line by line is on [[guide:what-to-look-for-in-a-kitchen-remodel-quote]], and how to compare scope is on [[guide:how-to-read-a-quote]]. [[homeguide-kitchen]] [[angi-kitchen]]",
    },
  ],
  writing: [
    "The cabinet line and grade, and the linear feet of base and wall cabinets.",
    "The countertop material, thickness, edge, and the number of cutouts. [[homeguide-countertops]]",
    "Whether any plumbing, gas, or electrical moves, and whether any wall comes out. [[homeguide-kitchen]]",
    "Whether appliance installation, hardware, demolition, and haul-away are included. [[angi-kitchen]]",
    "Who pulls the permit, and whether the fee is in the price. [[homeguide-kitchen]]",
    "The price for your own kitchen size is on [[hub:kitchen-remodel-cost|the kitchen remodel cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 10x10 kitchen remodel cost?",
      answer:
        "HomeGuide's 100 sq ft row is $6,000–$15,000 for a small or partial remodel, $15,000–$25,000 for an average full remodel, and $25,000–$35,000 for high-end. Angi's 100 sq ft row is $7,500–$25,000. BuildItCost's own estimate for this sample job, materials plus its labor planning range, is $14,667.79–$18,667.79 at budget, $27,075.37–$33,075.37 at mid-range, and $49,027.50–$61,027.50 at premium. These are published ranges and AI-assisted planning estimates, not quotes. [[homeguide-kitchen]] [[angi-kitchen]]",
    },
    {
      question: "How much of a 10x10 kitchen remodel is labor?",
      answer:
        "On BuildItCost's mid-range estimate for this kitchen, labor is $12,500–$18,500 against $14,575.37 in materials, or 46%–56% of the combined total. Published shares are lower: Angi says labor is typically 25% of the total, and HomeGuide lists installation and labor at 15% of a budget. [[angi-kitchen]] [[homeguide-kitchen]]",
    },
    {
      question: "How many cabinets does a 10x10 kitchen need?",
      answer:
        "BuildItCost's kitchen recipe gives a 10×10 kitchen 17 lin ft of base cabinets and 12 lin ft of wall cabinets. Cabinets are sold by the linear foot or as boxes of set widths, so ask a quote to state the linear feet it prices.",
    },
    {
      question: "Do I need a permit for a kitchen remodel?",
      answer:
        "Usually when the work changes plumbing, electrical wiring, or the layout. HomeGuide says $500–$1,500 and that most contractor bids include permit fees. Angi says $460–$2,770. This sample job keeps the same layout. See [[guide:permit-basics]]. [[homeguide-kitchen]] [[angi-kitchen]]",
    },
  ],
})

const basement = sampleJob({
  slug: "1000-sq-ft-basement-finishing-cost",
  title: "1,000 sq ft basement finishing cost",
  description:
    "Sample job: finishing a 1,000 sq ft basement as a rec room, line by line, with materials, labor split, price drivers, and extras quotes leave out.",
  dek: "One realistic basement, priced line by line: 1,000 sq ft finished from bare concrete into a rec room, with framed and insulated walls, drywall, paint, an LVP floor, lighting, and trim, and no bathroom. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["basement"],
  toolSlugs: ["drywall-calculator", "paint-calculator"],
  related: ["basement-egress-window-cost", "basement-finishing-permit-and-code-guide", "drywall-cost-and-quantities", "how-to-read-a-quote"],
  sources: ["homeguide-basement-remodel", "homeguide-drywall", "homeguide-lvp", "cvv-2025", "bls-oews-carpenters", "bls-oews-electricians"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 6, 2026 basement remodeling guide prices a 1,000 sq ft basement remodel at $25,000–$65,000, from its $25–$65 per sq ft range. The same page says finishing a basement costs $30–$50 per sq ft, or $15,000–$75,000 total. The 2025 Cost vs. Value report puts the average basement remodel at $52,012 nationally. This page takes one 1,000 sq ft finish and shows where the money goes. [[homeguide-basement-remodel]] [[cvv-2025]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "Framed walls: 2×4 studs and plates, with batt insulation in the walls.",
        "Drywall on the walls and ceiling, taped and finished, then primed and painted.",
        "An LVP floor with underlayment, and baseboard.",
        "Rough electrical: receptacles, switches, boxes, cable, and about one LED fixture per 80 sq ft.",
        "One prehung door into the finished area. No bathroom, no egress window, and no duct changes.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 40×25 ft basement, 1,000 sq ft, already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:basement-finishing-cost|the basement finishing cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's basement estimate for a 40×25 ft basement, with LVP as the floor, lists materials from the " + FILE + ", before sales tax and delivery, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost basement estimate, 1,000 sq ft with LVP flooring, materials and labor, national",
  tiers: [
    [6800.58, 22000, 36000],
    [11264.14, 36000, 58000],
    [19505.82, 52000, 82000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At every tier, labor is most of the combined total: 76%–84% at budget and mid-range, and 73%–81% at premium. The mid-range combined total, $47,264.14–$69,264.14, overlaps HomeGuide's $25,000–$65,000 for a 1,000 sq ft basement remodel and sits near the $52,012 Cost vs. Value average. The budget total, $28,800.58–$42,800.58, is inside HomeGuide's range. The premium total is above it, mostly because of the flooring and fixture grades in that column. [[homeguide-basement-remodel]] [[cvv-2025]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters and $30.38 for electricians (May 2025). Those are wages, not contractor billing rates. [[bls-oews-carpenters]] [[bls-oews-electricians]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's basement materials recipe for a 1,000 sq ft basement with LVP as the floor, priced from the " + FILE + ". Waste is included, and packaged items are rounded up to full sheets, bags, rolls, or gallons.",
  materialsCaption: "Materials for finishing a 1,000 sq ft basement with LVP flooring. " + FILE + ".",
  materials: [
    ["2×4 studs: 816 lin ft", "$587.52", "$775.20", "$1,101.60"],
    ["2×4 plates: 421.2 lin ft", "$303.26", "$400.14", "$568.62"],
    ["Wall insulation batts (R-13 / R-15 / R-21)", "$392", "$936", "$2,106"],
    ["Drywall: 70 sheets, 4×8 (1/2 in / 1/2 in lightweight / 5/8 in)", "$980", "$1,260", "$1,680"],
    ["Drywall screws, joint compound, tape, and corner bead", "$207", "$227", "$311"],
    ["Drywall primer: 7 gallons", "$126", "$224", "$336"],
    ["LVP (12 mil / 20 mil / rigid-core 28 mil): 1,080 sq ft", "$2,592", "$4,428", "$7,290"],
    ["Underlayment: 1,100 sq ft", "$385", "$715", "$1,540"],
    ["Wall and ceiling paint, and primer", "$490", "$824", "$1,184"],
    ["Receptacles, switches, boxes, and cable", "$166.20", "$217.40", "$415"],
    ["LED fixtures: 13", "$286", "$715", "$1,820"],
    ["Prehung door", "$120", "$240", "$520"],
    ["Baseboard: 144 lin ft", "$165.60", "$302.40", "$633.60"],
    ["Materials total", "$6,800.58", "$11,264.14", "$19,505.82"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Published prices for the same parts, from HomeGuide's basement guide: framing $18–$24 per lin ft, insulation $1.00–$4.50 per sq ft or $500–$4,500 for 500 to 1,000 sq ft, drywall $1.50–$3.50 per sq ft or $1,500–$7,000 for a 1,000 sq ft basement, electrical wiring $4–$9 per sq ft with labor or $2,000–$9,000 for 500 to 1,000 sq ft, recessed lighting $125–$300 per light, and trim $4–$10 per lin ft. Those are installed prices, so they include labor that the materials list leaves out. Count drywall sheets in the [[tool:drywall-calculator|drywall calculator]]. [[homeguide-basement-remodel]] [[homeguide-drywall]]",
    },
  ],
  drivers: [
    "An egress window. HomeGuide puts a basement egress window at $6,000–$8,000 installed, with a $7,000 average, including the well, digging, and foundation work, and says all basement living areas need some type of egress window or emergency exit. This sample job does not include one. The parts are priced on [[guide:basement-egress-window-cost]]. [[homeguide-basement-remodel]]",
    "A bathroom. HomeGuide prices adding a bathroom in an existing basement space at $5,000–$25,000, and in its room table at $2,500–$12,500. New plumbing is $450–$1,800 per fixture. This sample job has no bathroom. [[homeguide-basement-remodel]]",
    "Moisture, and what is behind the walls. HomeGuide prices basement waterproofing at $6,000–$18,000 including sealing walls and adding a pump and drain, mold removal at $1,500–$6,000, and foundation repair at $250–$800 for minor cracks and $2,000–$20,000 for major issues. Ducts that need to be boxed in add framing and drywall that this list does not count. [[homeguide-basement-remodel]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a basement finishing quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Permits, for structural projects", "$500–$2,000"],
    ["Blueprint plans", "$100–$1,500"],
    ["Radon testing", "$125–$400"],
    ["Mold inspection", "$300–$650"],
    ["Egress window, installed", "$6,000–$8,000"],
    ["Waterproofing, sealing walls plus pump and drain", "$6,000–$18,000"],
    ["Subfloor replacement", "$2.20–$4.75 per sq ft"],
    ["Drywall ceiling", "$2–$4 per sq ft, or $1,000–$4,000 for 500 to 1,000 sq ft"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says you need a permit to remodel a basement, and that remodeling without a permit is not safe and can affect your home's resale value. Ask each bidder to say in writing whether the permit and inspections, a moisture barrier or vapor barrier, ceiling drywall, HVAC supply and return changes, and an egress window are included. Permit and code rules for a basement finish are on [[guide:basement-finishing-permit-and-code-guide]]. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-basement-remodel]]",
    },
  ],
  writing: [
    "The finished area in sq ft, and whether the ceiling is drywall or left open.",
    "The insulation type and R-value, and what goes behind it against the foundation wall.",
    "Whether an egress window is included, and whether the space will be a bedroom. [[homeguide-basement-remodel]]",
    "Who pulls the permit, and which inspections are included. [[homeguide-basement-remodel]]",
    "The price for your own basement size is on [[hub:basement-finishing-cost|the basement finishing cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to finish a 1,000 sq ft basement?",
      answer:
        "HomeGuide's February 6, 2026 basement guide prices a 1,000 sq ft basement remodel at $25,000–$65,000, and finishing a basement at $30–$50 per sq ft. BuildItCost's own estimate for this 1,000 sq ft rec room, materials plus its labor planning range, is $28,800.58–$42,800.58 at budget, $47,264.14–$69,264.14 at mid-range, and $71,505.82–$101,505.82 at premium, with no bathroom or egress window. [[homeguide-basement-remodel]]",
    },
    {
      question: "How much does it cost to drywall a 1,000 sq ft basement?",
      answer:
        "HomeGuide lists $1,500–$7,000 to drywall a 1,000 sq ft basement, which it counts as 1,000–2,000 sq ft of drywall. The materials list on this page buys 70 sheets of 4×8 drywall for the walls and ceiling. [[homeguide-drywall]] [[homeguide-basement-remodel]]",
    },
    {
      question: "Does finishing a basement need a permit?",
      answer:
        "HomeGuide says yes, you need a permit to remodel a basement, and lists building permits at $500–$2,000 when structural changes are involved. Its drywall guide says new walls, a basement, or an attic finish need a permit, at $50–$400 when a drywall permit applies. Rules differ by city. See [[guide:basement-finishing-permit-and-code-guide]]. [[homeguide-basement-remodel]] [[homeguide-drywall]]",
    },
    {
      question: "Is LVP a good floor for a basement?",
      answer:
        "HomeGuide's luxury vinyl guide says LVT and LVP work well in basements because they are waterproof, typically don't need underlayment, and can be installed easily. It prices luxury vinyl in a basement of 300–2,000 sq ft at $1,200–$32,000 installed. [[homeguide-lvp]]",
    },
  ],
})

const lvp = sampleJob({
  slug: "1000-sq-ft-lvp-flooring-cost",
  title: "1,000 sq ft LVP flooring installation cost",
  description:
    "Sample job: 1,000 sq ft of LVP flooring, line by line, with the materials list, labor split, carpet tear-out, price drivers, and extras quotes leave out.",
  dek: "One realistic floor, priced line by line: 1,000 sq ft of main-level floor in 20 mil click-lock LVP, with underlayment, transitions, and shoe molding, over old carpet that is torn out. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["flooring"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["lvp-vs-laminate-vs-hardwood", "how-to-read-a-quote", "1000-sq-ft-basement-finishing-cost"],
  sources: ["homeguide-flooring", "homeguide-lvp"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's luxury vinyl guide, June 3, 2025, prices LVP and LVT at $4–$16 per sq ft installed, and its size table lists 1,000 sq ft at $4,000–$16,000. Its February 5, 2026 flooring guide gives the same $4–$16 installed range. This page takes one 1,000 sq ft LVP floor and shows where the money goes. How LVP compares with laminate and hardwood is on [[guide:lvp-vs-laminate-vs-hardwood]]. [[homeguide-lvp]] [[homeguide-flooring]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "1,080 sq ft of LVP bought for 1,000 sq ft of floor, which is the 8% waste in BuildItCost's flooring recipe, in 45 boxes.",
        "Underlayment, two transitions, and shoe molding. The recipe also counts baseboard around the rooms being floored.",
        "Old carpet torn out. Tile removal and subfloor replacement are priced separately below.",
      ],
    },
    {
      type: "p",
      text: "The CSV plan for this page used 10% waste, or 1,100 sq ft. This page uses the 8% waste in BuildItCost's own flooring recipe, so the quantities match the estimator.",
    },
    {
      type: "p",
      text: "Load this sample job into the estimator with 1,000 sq ft, LVP, and carpet removal already filled in, then enter your ZIP to adjust the labor for your area: [[hub:flooring-cost|the flooring installation cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's flooring estimator prices 1,000 sq ft of LVP from HomeGuide's published split: materials $2–$10 per sq ft and installation labor $2–$6 per sq ft, $4–$16 installed. Removing old carpet adds $0.70–$1.60 per sq ft of labor. BuildItCost's own materials list for the same floor, from the " + FILE + ", is in the next section.",
  splitCaption: "Flooring estimator, 1,000 sq ft of LVP, national. AI-assisted planning estimate, not a quote.",
  splitRowNames: ["LVP, no removal", "LVP, carpet removed", "LVP, tile removed"],
  splitHeaders: ["Scenario", "Materials", "Labor range", "Total", "Labor share of the total"],
  tiers: [
    [2000, 2000, 6000],
    [2000, 2700, 7600],
    [2000, 4000, 13000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "The rows are scenarios, not tiers. The first is LVP with no removal: $4,000–$16,000, which matches HomeGuide's 1,000 sq ft row. The second adds carpet removal, $700–$1,600, for $4,700–$17,600. The third is LVP with old tile removed, $2,000–$7,000 of removal, for $6,000–$23,000. Materials stay at $2,000–$10,000 in every row, because removal is labor. [[homeguide-lvp]] [[homeguide-flooring]]",
    },
    {
      type: "p",
      text: "A ZIP changes only the labor part. For 1,000 sq ft of LVP with carpet removal, the estimator gives $4,150–$16,020 for ZIP 75214 (Dallas-Fort Worth-Arlington), $4,470–$16,900 for ZIP 49503 (Grand Rapids-Wyoming-Kentwood), and $5,180–$19,050 for ZIP 60614 (Chicago-Naperville-Elgin).",
    },
  ],
  materialsIntro:
    "This is BuildItCost's flooring materials recipe for 1,000 sq ft with LVP chosen as the floor, priced from the " + FILE + ", before sales tax and delivery. Waste is included, and boxes, rolls, and sticks are rounded up.",
  materialsCaption: "Materials for 1,000 sq ft of LVP flooring. " + FILE + ".",
  materials: [
    ["LVP: 1,080 sq ft, 45 boxes (12 mil / 20 mil / rigid-core 28 mil)", "$2,592", "$4,428", "$7,290"],
    ["Underlayment: 1,100 sq ft, 11 rolls", "$385", "$715", "$1,540"],
    ["Transitions: 2", "$24", "$56", "$110"],
    ["Spacers, nails, or adhesive: 5 boxes", "$90", "$160", "$240"],
    ["Baseboard: 144 lin ft", "$165.60", "$302.40", "$633.60"],
    ["Shoe molding: 144 lin ft", "$79.20", "$136.80", "$259.20"],
    ["Materials total", "$3,335.80", "$5,798.20", "$10,072.80"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "The mid-range column is the 20 mil LVP in this sample job. All three materials totals sit inside the estimator's $2,000–$10,000 materials range. HomeGuide's February 2026 flooring guide lists underlayment at $0.50–$3.50 per sq ft installed, and its luxury vinyl guide lists baseboards at $5.50–$11.00 per piece. Count boxes for your own floor with the [[tool:tile-flooring-calculator|tile and flooring calculator]]. [[homeguide-flooring]] [[homeguide-lvp]]",
    },
  ],
  drivers: [
    "The subfloor. HomeGuide prices replacing a subfloor at $2.20–$4.75 per sq ft for materials and labor, or $440–$1,200 for a repair. For 1,000 sq ft with carpet removal and the subfloor replaced, the estimator gives $6,900–$22,350. Leveling a subfloor is part of the same question: ask whether floor prep is in the price. [[homeguide-lvp]]",
    "Stairs. HomeGuide says installing flooring on stairs is more difficult and typically increases labor costs. This sample job is a main-level floor with no stairs priced. [[homeguide-lvp]]",
    "What comes out. Removing carpet is $0.70–$1.60 per sq ft, $700–$1,600 for 1,000 sq ft. Removing tile is $2–$7 per sq ft, $2,000–$7,000. The estimator publishes removal only for carpet and tile. [[homeguide-flooring]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in an LVP quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Moving furniture", "$25–$75 per room; some flooring companies move furniture for free"],
    ["Removing old carpet", "$0.70–$1.60 per sq ft"],
    ["Removing old tile", "$2–$7 per sq ft"],
    ["Subfloor replacement", "$2.20–$4.75 per sq ft, or $440–$1,200 for a repair"],
    ["Underlayment", "$0.50–$3.50 per sq ft installed"],
    ["Baseboards", "$5.50–$11.00 per piece"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says flooring installers may charge a minimum service fee for small jobs. Ask each bidder to say in writing whether furniture moving, removal and haul-away of the old floor, subfloor repair, underlayment, transitions, and shoe molding are included, and whether a toilet is pulled and reset where the floor runs into a bathroom. Then compare the total on the [[tool:quote-checker|quote checker]]. How to compare scope is on [[guide:how-to-read-a-quote]]. [[homeguide-lvp]]",
    },
  ],
  writing: [
    "The floor area, the waste percentage, and the sq ft of LVP to be bought.",
    "The wear layer and core type. HomeGuide says rigid or stone core flooring is more durable than flexible core. [[homeguide-lvp]]",
    "What old floor is removed, and whether disposal is included.",
    "Whether subfloor repair or leveling is included, or priced per sq ft. [[homeguide-lvp]]",
    "The price for your own floor size and ZIP is on [[hub:flooring-cost|the flooring installation cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to install 1,000 sq ft of LVP flooring?",
      answer:
        "HomeGuide's luxury vinyl guide lists 1,000 sq ft at $4,000–$16,000 installed, at $4–$16 per sq ft. With old carpet removed, BuildItCost's flooring estimator gives $4,700–$17,600. Both are published ranges or AI-assisted planning estimates, not quotes. [[homeguide-lvp]]",
    },
    {
      question: "How much of an LVP installation is labor?",
      answer:
        "HomeGuide splits luxury vinyl into $2–$10 per sq ft for materials and $2–$6 per sq ft for installation labor and job supplies. On 1,000 sq ft that is $2,000–$10,000 in materials and $2,000–$6,000 in labor, so labor is up to half of the low end. [[homeguide-lvp]]",
    },
    {
      question: "How much does it cost to remove carpet before installing LVP?",
      answer:
        "HomeGuide prices removing old carpet at $0.70–$1.60 per sq ft, which is $700–$1,600 for 1,000 sq ft. Removing tile is $2–$7 per sq ft. [[homeguide-lvp]] [[homeguide-flooring]]",
    },
  ],
})

const painting = sampleJob({
  slug: "1500-sq-ft-interior-painting-cost",
  title: "Cost to paint a 1,500 sq ft house interior",
  description:
    "Sample job: painting the inside of a 1,500 sq ft house, line by line, with materials, labor split, price drivers, and extras quotes leave out.",
  dek: "One realistic repaint, priced line by line: the interior of a 1,500 sq ft single-story house, with walls, ceilings, and trim in two coats of mid-grade paint, plus primer, caulk, and masking. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["painting"],
  toolSlugs: ["paint-calculator"],
  related: ["interior-painting-cost-by-room", "interior-paint-planning", "drywall-cost-and-quantities", "how-to-read-a-quote"],
  sources: ["homeguide-paint", "angi-paint-house", "angi-paint-room", "sw-superpaint", "bls-oews-painters", "epa-rrp-lead-safe"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 6, 2026 painting guide lists painting the interior of a 1,500 sq ft house at $1,300–$4,400, with walls only at the low end and baseboards, trim, and ceilings at the high end. Angi's October 14, 2026 guide puts the average whole interior at $2,023, with most homeowners paying $965–$3,090. This page takes one 1,500 sq ft interior and shows where the money goes. Room-by-room prices are on [[guide:interior-painting-cost-by-room]]. [[homeguide-paint]] [[angi-paint-house]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "Walls, ceilings, and trim, in two coats.",
        "Primer, painter's tape, caulk, drop cloths, and a roller and brush kit.",
        "Standard ceiling height. Repairs, and a big color change that needs more coats, are priced separately below.",
      ],
    },
    {
      type: "p",
      text: "The painting estimator prices by room, not by house size, and each room it prices by size must be 100–400 sq ft. The button at the top of this page opens it with four rooms of 400, 400, 400, and 300 sq ft, 1,500 sq ft in all, and walls, trim, and ceiling selected. Your own rooms can be entered in place of these. Enter your ZIP to adjust the labor for your area: [[hub:interior-painting-cost|the interior painting cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's painting estimate for a 50×30 ft area, 1,500 sq ft, with ceiling and trim included, lists materials from the " + FILE + ", and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost painting estimate, 1,500 sq ft, walls, ceiling, and trim, materials and labor, national",
  tiers: [
    [882, 4396.78, 7144.77],
    [1523, 7144.77, 11541.56],
    [2243, 10991.96, 17861.93],
  ],
  splitAfter: [
    {
      type: "p",
      text: "Labor is most of the total at every tier: 82%–89% at mid-range. HomeGuide says labor is 70%–85% of the total cost of painting a room, and Angi says 60%–90%. The painting estimator, for the same 1,500 sq ft as four rooms with walls, trim, and ceiling, gives $5,030–$18,520, with materials $1,130–$4,170 and labor $3,900–$14,360. For walls only it gives $2,480–$9,290. [[homeguide-paint]] [[angi-paint-room]]",
    },
    {
      type: "p",
      text: "Those totals are higher than HomeGuide's $1,300–$4,400 for a 1,500 sq ft house. Angi's own size table also runs above its typical range, at $2,000–$6,000 for 1,000 sq ft and $4,600–$13,800 for 2,300 sq ft. Use the published house-size rows as one check and the room-by-room count as another, and ask a quote which scope it covers. For a ZIP check, the estimator gives $4,730–$17,400 for ZIP 75214 (Dallas-Fort Worth-Arlington), $4,990–$18,370 for ZIP 49503 (Grand Rapids-Wyoming-Kentwood), and $6,000–$22,110 for ZIP 60614 (Chicago-Naperville-Elgin). [[homeguide-paint]] [[angi-paint-house]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's painting materials recipe for 1,500 sq ft with ceiling and trim included, priced from the " + FILE + ", before sales tax. Gallons are rounded up.",
  materialsCaption: "Materials to paint a 1,500 sq ft interior, walls, ceilings, and trim. " + FILE + ".",
  materials: [
    ["Wall paint, 2 coats on 1,248 sq ft of wall after openings: 8 / 7 / 7 gallons", "$224", "$406", "$616"],
    ["Ceiling paint, 2 coats on 1,500 sq ft: 10 / 9 / 8 gallons", "$240", "$378", "$512"],
    ["Primer, 1 coat: 10 gallons", "$180", "$320", "$480"],
    ["Trim enamel: 1 gallon", "$32", "$62", "$92"],
    ["Painter's tape: 4 rolls", "$20", "$32", "$48"],
    ["Caulk: 7 tubes", "$28", "$49", "$77"],
    ["Drop cloths: 10", "$140", "$240", "$360"],
    ["Roller, brush, and tray kit", "$18", "$36", "$58"],
    ["Materials total", "$882", "$1,523", "$2,243"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Wall paint, ceiling paint, primer, and trim enamel together come to 29 gallons at budget, 27 at mid-range, and 26 at premium. The budget list buys more gallons because the price file plans 320 sq ft per gallon at budget, 370 at mid-range, and 400 at premium. Sherwin-Williams' SuperPaint data sheet lists 350–400 sq ft per gallon. HomeGuide prices wall paint at $15–$50 a gallon and primer at $15–$30. Count gallons for your own rooms in the [[tool:paint-calculator|paint calculator]]. [[sw-superpaint]] [[homeguide-paint]]",
    },
  ],
  drivers: [
    "Scope: walls only, or walls plus trim and ceilings. HomeGuide lists a 1,500 sq ft interior at $1,300–$4,400, with walls only at the low end and baseboards, trim, and ceilings at the high end. The estimator gives $2,480–$9,290 for walls only and $5,030–$18,520 with trim and ceiling for 1,500 sq ft. [[homeguide-paint]]",
    "Color changes. HomeGuide says a light-to-dark or dark-to-light change, and bright or deep colors, can need more coats. Angi says going dark to light takes extra coats, and that each extra coat adds $50–$70 per 300–400 sq ft of wall in combined materials and labor. [[homeguide-paint]] [[angi-paint-room]]",
    "Repairs and ceiling height. Angi says drywall repair runs $300–$900 and averages about $600. HomeGuide says ceilings over 10 feet add 10%–50%; with high ceilings the estimator gives $5,530–$27,790 for this 1,500 sq ft. [[angi-paint-room]] [[homeguide-paint]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in an interior painting quote",
  omissionsHeaders: ["Line", "Published cost", "Source"],
  omissions: [
    ["Drywall repair", "$300–$900, about $600 average", "Angi"],
    ["Each extra coat", "$50–$70 per 300–400 sq ft of wall", "Angi"],
    ["Ceilings over 10 ft", "Adds 10%–50%", "HomeGuide"],
    ["Minimum fee", "$250–$500+ at many painters", "HomeGuide"],
    ["Trim and baseboards", "$1–$3 per lin ft; up to $6 when ornate", "Angi"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Ask each bidder to say in writing whether closets, ceilings, trim, doors, repairs, primer, and the number of coats are included, and whether furniture is moved and covered. Closets and accent walls are easy to leave out of a whole-house price. Compare a bid on the [[tool:quote-checker|quote checker]]. How to compare scope is on [[guide:how-to-read-a-quote]].",
    },
    {
      type: "p",
      text: "In a home built before 1978, EPA's Renovation, Repair and Painting rule requires anyone paid to disturb paint to be certified in lead-safe work practices. More on that rule is on [[guide:interior-painting-cost-by-room]]. [[epa-rrp-lead-safe]]",
    },
  ],
  writing: [
    "Which surfaces are included: walls, ceilings, trim, doors, and closets.",
    "The number of coats, and whether primer is included. [[angi-paint-room]]",
    "How repairs are priced, and whether ceilings over 10 ft change the price. [[homeguide-paint]]",
    "The paint brand and line.",
    "The price for your own rooms and ZIP is on [[hub:interior-painting-cost|the interior painting cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to paint the interior of a 1,500 sq ft house?",
      answer:
        "HomeGuide lists $1,300–$4,400 for a 1,500 sq ft house, walls only at the low end and baseboards, trim, and ceilings at the high end. BuildItCost's painting estimator, pricing 1,500 sq ft as four rooms with walls, trim, and ceiling, gives $5,030–$18,520, or $2,480–$9,290 for walls only. These are published ranges and AI-assisted planning estimates, not quotes. [[homeguide-paint]]",
    },
    {
      question: "How much of an interior paint job is labor?",
      answer:
        "Most of it. HomeGuide says labor is 70%–85% of the total cost of painting a room, and Angi says 60%–90%. On BuildItCost's mid-range estimate for this 1,500 sq ft interior, labor is $7,144.77–$11,541.56 against $1,523 in materials, or 82%–88% of the combined total. [[homeguide-paint]] [[angi-paint-room]]",
    },
    {
      question: "How many gallons of paint does a 1,500 sq ft interior take?",
      answer:
        "BuildItCost's materials list for 1,500 sq ft with walls, ceilings, and trim buys 29 gallons at budget, 27 at mid-range, and 26 at premium, counting wall paint, ceiling paint, primer, and trim enamel. The gallons differ because the price file plans 320, 370, and 400 sq ft per gallon by tier.",
    },
  ],
})

const slab = sampleJob({
  slug: "20x20-concrete-slab-cost",
  title: "20x20 concrete slab cost",
  description:
    "Sample job: a 20x20 concrete slab, 400 sq ft at 4 inches, with materials, labor split, short-load fees, price drivers, and extras quotes leave out.",
  dek: "One realistic slab, priced line by line: a 20×20 ft concrete slab, 400 sq ft, 4 inches thick, for a garage or workshop, with a gravel base, vapor barrier, wire mesh, forms, and a short load of ready-mix. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["concrete"],
  toolSlugs: ["concrete-slab", "gravel-calculator"],
  related: ["concrete-cost-per-yard", "concrete-slab-and-gazebo-pad", "plan-a-concrete-slab", "shed-foundation-cost"],
  sources: ["homeguide-concrete-slab", "homeguide-concrete", "quikrete-1101", "bls-oews-cement", "bls-oews-metro-cement-2025"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 3, 2026 concrete slab guide lists a 20×20 slab, 400 sq ft, at $2,400–$4,800 installed, from its $6–$12 per sq ft average. It prices a 2-car garage floor, most of them 20×20 to 24×24 and made with reinforced concrete 4 to 6 inches thick, at $2,400–$6,900. This page takes one 20×20 slab at 4 inches and shows where the money goes. [[homeguide-concrete-slab]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "A 4 inch slab: 400 sq ft at 4 inches is 4.9 cubic yards, and the order is 5.5 cubic yards with 8% waste.",
        "Ready-mix delivery, with the short-load adder and on-site mixing fee for a load under 10 cubic yards.",
        "About 4 inches of compacted gravel base, a vapor barrier, and 6×6 welded wire mesh.",
        "Form boards, form stakes, and an expansion joint where the slab meets a building or an existing slab.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 20×20 ft slab and the 4 inch slab option already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:concrete-slab-cost|the concrete slab cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's slab estimate for a 20×20 ft slab at 4 inches lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost slab estimate, 20×20 ft (400 sq ft), 4 in slab, materials and labor, national",
  tiers: [
    [1831.07, 1600, 2800],
    [2147.08, 2400, 4400],
    [2629.26, 3600, 6000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $2,147.08 and labor is $2,400–$4,400, so labor is 53%–67% of the combined total. HomeGuide says labor makes up 40%–50% of a concrete slab's total cost and materials the remaining 50%–60%, and it prices slab labor at $3–$5 per sq ft, which is $1,200–$2,000 for 400 sq ft. The mid-range combined total, $4,547.08–$6,547.08, is above HomeGuide's $2,400–$4,800 for a 20×20 slab, partly because the materials list carries the short-load fees. The budget total, $3,431.07–$4,631.07, overlaps that range. [[homeguide-concrete-slab]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $27.41 an hour for cement masons and concrete finishers (May 2025). The metro median is $23.45 in Dallas-Fort Worth-Arlington and $38.95 in Chicago-Naperville-Elgin. Those are wages, not contractor billing rates. [[bls-oews-cement]] [[bls-oews-metro-cement-2025]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's slab materials recipe for a 20×20 ft slab at 4 inches, priced from the " + FILE + ". Waste is included, and rolls are rounded up.",
  materialsCaption: "Materials for a 20×20 ft concrete slab, 4 in thick. " + FILE + ".",
  materials: [
    ["Ready-mix: 5.5 cu yd (3,000 psi / 3,500 psi / 4,000 psi with fiber)", "$852.50", "$979", "$1,155"],
    ["Short-load adder, under 10 cu yd: 5.5 cu yd at $53", "$291.50", "$291.50", "$291.50"],
    ["On-site mixing fee, 5 to 5.75 cu yd", "$70", "$70", "$70"],
    ["Crushed gravel base, about 4 in: 5.43 cu yd", "$206.42", "$249.88", "$315.06"],
    ["6×6 wire mesh: 3 rolls, 450 sq ft", "$144", "$189", "$247.50"],
    ["Vapor barrier: 2 rolls, 800 sq ft (6 mil / 10 mil / 15 mil)", "$128", "$192", "$304"],
    ["Form boards: 84 lin ft", "$96.60", "$121.80", "$155.40"],
    ["Form stakes: 22", "$24.20", "$30.80", "$57.20"],
    ["Expansion joint: 21 lin ft", "$17.85", "$23.10", "$33.60"],
    ["Materials total", "$1,831.07", "$2,147.08", "$2,629.26"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "The short-load adder and mixing fee together are $361.50, about 17% of the mid-range materials total. HomeGuide's January 6, 2026 concrete price page adds $53 per cubic yard to a delivery under 10 cubic yards, and describes an on-site mixing fee that climbs as the load gets smaller. The CSV plan for this page named a #4 rebar grid; BuildItCost's slab recipe uses welded wire mesh, so that is what the list shows. HomeGuide lists wire mesh, steel rebar, a vapor barrier, and thicker edges as reinforcement that large slabs may need. Count yards with the [[tool:concrete-slab|concrete slab calculator]]. [[homeguide-concrete]] [[homeguide-concrete-slab]]",
    },
  ],
  drivers: [
    "Thickness and edges. HomeGuide prices a 4 inch slab at $6–$8 per sq ft installed and a 6 inch slab at $8–$10. A thicker slab, or thicker edges, uses more concrete than this 4 inch sample. [[homeguide-concrete-slab]]",
    "Access. HomeGuide says installers may charge more for areas that are difficult to access, and that special equipment for grading or pouring in hard-to-reach areas may increase labor costs. [[homeguide-concrete-slab]]",
    "Excavation and grading. HomeGuide prices leveling or regrading at $0.40–$2.00 per sq ft, or $500–$1,000 to even out a small yard or patio area, and its concrete price page lists a tractor and operator for grading at $60 per hour. [[homeguide-concrete-slab]] [[homeguide-concrete]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a concrete slab quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Short-load adder, under 10 cu yd", "$53 per cu yd"],
    ["Leveling or regrading", "$0.40–$2.00 per sq ft, or $500–$1,000 for a small area"],
    ["Gravel base", "$1–$3 per sq ft, or $10–$50 per ton"],
    ["Concrete sealing", "$1–$3 per sq ft"],
    ["Removing an old slab, with disposal", "$3–$8 per sq ft"],
    ["Saturday delivery", "$8 per cu yd"],
    ["Delivery past 20 miles from the plant", "$9.50 per mile"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Sealing at $1–$3 per sq ft would be $400–$1,200 for 400 sq ft (arithmetic on HomeGuide's rate). Ask each bidder to say in writing whether excavation, dirt haul-off, the gravel base, the short-load fee, sealing, removal of an old slab, and any permit are included. Permit fees for a patio are on [[guide:plan-a-concrete-slab]]. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-concrete-slab]] [[homeguide-concrete]]",
    },
  ],
  writing: [
    "The slab size, thickness, and concrete strength.",
    "The cubic yards ordered, and whether short-load fees are included. [[homeguide-concrete]]",
    "The base depth, reinforcement, and vapor barrier. [[homeguide-concrete-slab]]",
    "Whether grading, haul-off, and sealing are included.",
    "The price for your own slab size is on [[hub:concrete-slab-cost|the concrete slab cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 20x20 concrete slab cost?",
      answer:
        "HomeGuide's February 3, 2026 slab guide lists a 20×20 slab, 400 sq ft, at $2,400–$4,800 installed. BuildItCost's own estimate for this 4 inch slab, materials plus its labor planning range, is $3,431.07–$4,631.07 at budget, $4,547.08–$6,547.08 at mid-range, and $6,229.26–$8,629.26 at premium. [[homeguide-concrete-slab]]",
    },
    {
      question: "How much concrete does a 20x20 slab need?",
      answer:
        "At 4 inches, 400 sq ft is 4.9 cubic yards. With the 8% waste in BuildItCost's slab recipe, the order is 5.5 cubic yards. HomeGuide says to add 5%–10% for waste and spills. [[homeguide-concrete]]",
    },
    {
      question: "What is a short-load fee?",
      answer:
        "A charge for a ready-mix order smaller than a full truck. HomeGuide's January 6, 2026 concrete price page adds $53 per cubic yard to a delivery under 10 cubic yards. On this 5.5 cubic yard order that is $291.50, plus a $70 on-site mixing fee in the price file. [[homeguide-concrete]]",
    },
  ],
})

const windows = sampleJob({
  slug: "10-window-replacement-cost",
  title: "Cost to replace 10 windows",
  description:
    "Sample job: replacing 10 double-hung vinyl windows, line by line, with the materials list, labor split, price drivers, and the extras quotes leave out.",
  dek: "One realistic window job, priced line by line: 10 double-hung vinyl windows with low-E glass, replaced in the same openings, with low-expansion foam and drip cap. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["windows"],
  toolSlugs: [],
  related: ["how-to-read-a-quote", "permit-basics", "basement-egress-window-cost"],
  sources: ["homeguide-window", "cvv-2025", "epa-rrp-lead-safe"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 5, 2026 window replacement guide prices 10 single-hung windows in basic frames like aluminum or vinyl at $4,500–$15,000 installed, from $450–$1,500 per window. It prices vinyl windows at $350–$1,500 per window including labor, and double-hung windows at $350–$2,500 per unit with installation. This page takes one job of 10 double-hung vinyl windows and shows where the money goes. [[homeguide-window]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "10 vinyl double-hung windows, low-E at mid-range, each figured as 3 ft wide.",
        "One can of low-expansion window foam per window.",
        "Aluminum drip cap, 37.8 lin ft.",
        "The same openings: no new openings cut, and no change in window size.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with 10 double-hung windows already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:window-replacement-cost|the window replacement cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's window estimate for 10 double-hung windows lists materials from the " + FILE + ", before sales tax and delivery, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost window estimate, 10 double-hung windows, materials and labor, national",
  tiers: [
    [2971.58, 1500, 2800],
    [4766.7, 2500, 4500],
    [8423.16, 4000, 7000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $4,766.70 and labor is $2,500–$4,500, so labor is 34%–49% of the combined total. HomeGuide says the window unit itself makes up 65%–75% of the replacement cost, with labor the remaining 25%–35%, and prices labor at $100–$500 per window, which is $1,000–$5,000 for 10 windows. The mid-range combined total, $7,266.70–$9,266.70, is inside HomeGuide's $4,500–$15,000 for 10 windows. For comparison, the 2025 Cost vs. Value report puts vinyl window replacement at $22,073 nationally. [[homeguide-window]] [[cvv-2025]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's window materials recipe for 10 double-hung windows, priced from the " + FILE + ".",
  materialsCaption: "Materials for replacing 10 double-hung windows. " + FILE + ".",
  materials: [
    ["Windows: 10 (vinyl double-hung / vinyl double-hung, low-E / clad-wood double-hung, low-E)", "$2,850", "$4,600", "$8,200"],
    ["Low-expansion window foam: 10 cans", "$80", "$110", "$140"],
    ["Aluminum drip cap: 37.8 lin ft", "$41.58", "$56.70", "$83.16"],
    ["Materials total", "$2,971.58", "$4,766.70", "$8,423.16"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "HomeGuide prices window units alone at $250–$1,400+, and double-hung windows at $250–$2,000 per window for the unit only. Its low-E note says a low-E coating increases the window price by 10%–20%. The premium column uses clad-wood units, which the price file treats as the premium double-hung. [[homeguide-window]]",
    },
  ],
  drivers: [
    "Pocket or full-frame installation. HomeGuide says full-frame replacement includes a new window frame and sashes, while pocket-window replacement fits a window inside the existing frame, and is common when replacing a window with another of the same size and style. This sample job keeps the same openings. [[homeguide-window]]",
    "Frame material. HomeGuide's installed prices per window are $200–$1,500 for vinyl, $400–$2,000 for fiberglass, and $800–$3,800 for wood. In the list above, the window line goes from $2,850 for vinyl to $8,200 for clad wood. [[homeguide-window]]",
    "Size, access, and glass. HomeGuide says labor charges may be higher for second-story windows or windows that are difficult to access, and that larger windows may need at least two installers to lift. Double-pane windows are $400–$2,000 installed and triple-pane $450–$3,000. [[homeguide-window]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a window replacement quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Permit, when the window size changes", "$50–$200 for reframing the opening"],
    ["Siding repair around a rotted frame", "$2–$14 per sq ft"],
    ["Low-E coating", "Increases the window price by 10%–20%"],
    ["Window screen replacement", "$100–$350 per window installed"],
    ["Weather-stripping", "$5–$10 per window installed"],
    ["New window installation where there was no window", "$500–$2,000 per window"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says replacing current windows with new windows of the same size and type typically doesn't require a permit. Its list of questions for installers includes \"Does this estimate include the new window, labor, new parts, and cleanup?\" and \"What other associated costs should I expect?\" Ask each bidder to say in writing whether old windows are hauled away, whether rotted sills or trim are repaired and at what rate, and whether interior trim and paint are included. In a home built before 1978, EPA's Renovation, Repair and Painting rule applies to paid work that disturbs lead-based paint. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-window]] [[epa-rrp-lead-safe]]",
    },
  ],
  writing: [
    "The number of windows, and the size, type, and frame material of each. [[homeguide-window]]",
    "Pocket or full-frame installation. [[homeguide-window]]",
    "The glass package: double or triple pane, and low-E. [[homeguide-window]]",
    "Whether haul-away, carpentry repairs, trim, and cleanup are included. [[homeguide-window]]",
    "What the warranty covers, and for how long. [[homeguide-window]]",
  ],
  faq: [
    {
      question: "How much does it cost to replace 10 windows?",
      answer:
        "HomeGuide's February 5, 2026 guide lists 10 single-hung windows in basic frames like aluminum or vinyl at $4,500–$15,000 installed. BuildItCost's own estimate for 10 double-hung windows, materials plus its labor planning range, is $4,471.58–$5,771.58 at budget, $7,266.70–$9,266.70 at mid-range, and $12,423.16–$15,423.16 at premium with clad-wood units. [[homeguide-window]]",
    },
    {
      question: "How much does it cost to replace one vinyl window?",
      answer:
        "HomeGuide prices vinyl windows at $350–$1,500 per window including labor, and vinyl of all types at $200–$1,500 installed. Labor alone is $100–$500 per window. [[homeguide-window]]",
    },
    {
      question: "Do replacement windows need a permit?",
      answer:
        "Not usually, if the size stays the same. HomeGuide says replacing current windows with new windows of the same size and type typically doesn't require a permit, and that changing the window size requires a permit that costs $50–$200 for reframing the opening. [[homeguide-window]]",
    },
  ],
})

const roofingQuote: GuideDef = {
  slug: "what-to-look-for-in-a-roofing-quote",
  title: "What to look for in a roofing quote",
  description:
    "What a roofing quote should itemize: squares and waste, tear-off, underlayment, flashing, decking unit prices, permits, and warranties, with prices.",
  dek: "A roofing quote is only comparable when it names the same roof, the same layers, and the same extras. This page lists the lines a roofing bid should show, the published price bands for each, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["roofing"],
  toolSlugs: ["roofing-calculator"],
  related: ["roof-replacement-cost-2000-sq-ft", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-roof-replacement", "homeguide-architectural-shingles", "gaf-bundles", "bls-oews-roofers-2025"],
  faq: [
    {
      question: "What should be included in a roofing estimate?",
      answer:
        "The roof area in squares, the shingle line, tear-off and how many layers, underlayment, ice-and-water shield, drip edge and flashing, vents, the unit price for replacing damaged decking, the permit, cleanup, and both warranties. HomeGuide's list of questions for roofers includes \"Does the estimate include tearing off the old roof?\" and \"Will you obtain the necessary permits?\" [[homeguide-roof-replacement]]",
    },
    {
      question: "How much does tear-off add to a roofing quote?",
      answer:
        "HomeGuide prices tearing off old shingles at $1–$3 per sq ft. On BuildItCost's 2,000 sq ft sample roof, the estimator gives $8,000–$12,000 with no tear-off and $10,000–$18,000 with one layer torn off. [[homeguide-roof-replacement]]",
    },
    {
      question: "How do I compare two roofing quotes?",
      answer:
        "Put the lines side by side and check that both count the same squares, the same layers torn off, and the same decking allowance. Then enter each total on the [[tool:quote-checker|quote checker]] to compare it with a materials subtotal and a separate labor range. The general method is on [[guide:how-to-read-a-quote]].",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's November 7, 2025 roof replacement guide prices a roof replacement by the square foot and lists the extras that change the total: tear-off, decking, flashing, vents, and the permit. A quote that gives one lump sum hides which of those are included. One roof priced line by line is on [[guide:roof-replacement-cost-2000-sq-ft|the 2,000 sq ft roof replacement sample job]]. [[homeguide-roof-replacement]]",
    },
    { type: "h2", text: "Lines a roofing quote should show" },
    {
      type: "table",
      caption: "Roofing quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Roof area", "Squares, and whether measured on the roof or taken from the house size", "Priced per sq ft of roof"],
        ["Shingles", "The shingle line and grade", "Architectural shingle materials $100–$250 per square"],
        ["Tear-off", "Whether the old roof comes off, and how many layers", "$1–$3 per sq ft"],
        ["Underlayment", "Felt or synthetic, and whether it is included", "$0.10–$0.80 per sq ft, materials"],
        ["Drip edge", "Included, or its own line", "$1.50–$3.00 per lin ft"],
        ["Flashing", "New flashing, or reused", "$400–$1,000 for full replacement"],
        ["Roof vent", "Number and type of vents", "$200–$700"],
        ["Decking", "The unit price per sheet or per sq ft for damaged decking", "$2–$5 per sq ft installed"],
        ["Permit", "Who pulls it, and whether the fee is included", "$100–$500"],
        ["Fascia and soffit", "Only if replacement is needed", "Fascia $5–$12 per lin ft; soffit $4–$22 per lin ft"],
      ],
    },
    {
      type: "p",
      text: "Waste belongs on the shingle line. BuildItCost's roofing recipe adds 14% waste at 6/12, and GAF says most 3-tab and architectural shingles come 3 bundles to a square. Ask for the squares ordered, not only the squares measured, and count them in the [[tool:roofing-calculator|roofing calculator]]. [[gaf-bundles]]",
    },
    { type: "h2", text: "Warranties" },
    {
      type: "p",
      text: "Ask for two warranties in writing: the manufacturer's warranty on the shingles, and the contractor's workmanship warranty. A quote that names only the product warranty leaves the installation uncovered. The general check on a bid is on [[guide:how-to-read-a-quote]].",
    },
    { type: "h2", text: "Red flags and hidden extras" },
    {
      type: "ul",
      items: [
        "One lump sum with no squares, layers, or materials named.",
        "No mention of tear-off. HomeGuide says a roof-over saves the removal cost but shortens the roof's life, and most cities allow no more than two layers. [[homeguide-roof-replacement]]",
        "Decking repairs with no unit price. If all the sheathing on a 2,000 sq ft roof is replaced, the estimator adds $2–$5 per sq ft, or $4,000–$10,000. [[homeguide-architectural-shingles]]",
        "No permit line. HomeGuide lists roof replacement permits at $100–$500. [[homeguide-roof-replacement]]",
        "A payment schedule that asks for the full price before the work is done. The hiring notes on the quote guide cover this. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide's architectural shingles page says labor is about 60%–70% of the installed cost. On the estimator's national split for a 2,000 sq ft architectural shingle roof with one layer torn off, labor including tear-off is 50% of the low end and 67% of the high end. Local labor follows wages: the Bureau of Labor Statistics' national median wage for roofers is $26.65 an hour (May 2025). That is a wage, not a contractor billing rate. [[homeguide-architectural-shingles]] [[bls-oews-roofers-2025]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the roofing bid, with roofing preselected, on the [[tool:quote-checker|quote checker]]: it compares the bid with a materials subtotal and a separate labor range. Then check the squares in the [[tool:roofing-calculator|roofing calculator]] and compare the lines with [[guide:roof-replacement-cost-2000-sq-ft|the 2,000 sq ft roof sample job]]. Price your own roof on [[hub:roofing-cost|the roof replacement cost estimator]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates, including the estimator totals and splits, is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const hvacQuote: GuideDef = {
  slug: "what-to-look-for-in-an-hvac-quote",
  title: "What to look for in an HVAC quote",
  description:
    "An HVAC quote checklist: load calculation, model numbers, SEER2 and AFUE ratings, ductwork, removal, permits, and warranties, with published price bands.",
  dek: "Two HVAC quotes can name the same tonnage and still describe different jobs. This checklist lists what an HVAC bid should show, the published price bands for each line, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["addition"],
  toolSlugs: [],
  related: ["hvac-replacement-cost-by-system", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-hvac", "homeguide-heat-pump", "angi-hvac", "doe-consumer-heating-cooling", "doe-cac-2023-faq", "epa-hfc-technology-transitions", "defiance-hvac-fees-2026", "applevalley-fees-2026", "bls-oews-hvac-mechanics"],
  faq: [
    {
      question: "What should an HVAC quote include?",
      answer:
        "The make and model numbers of the equipment, the size and how it was chosen, the efficiency ratings, whether ductwork is replaced or reused, the thermostat, removal of the old equipment, the permit, and both warranties. HomeGuide says contractors typically include permit fees in the estimate, so ask for the line item. [[homeguide-hvac]]",
    },
    {
      question: "Should an HVAC quote be based on a load calculation?",
      answer:
        "The Department of Energy says to size from a Manual J load calculation, because the old rule of one ton per 400 to 500 sq ft ignores climate and the efficiency of the house, and an oversized system can cost too much and lead to mold and poor indoor air quality. Ask the bidder how the size was chosen. [[doe-consumer-heating-cooling]]",
    },
    {
      question: "How much does HVAC replacement cost?",
      answer:
        "HomeGuide's August 27, 2025 guide says $5,000–$11,000 with a new furnace and AC unit, with a national average of $8,000. Angi says most homeowners spend $5,000–$12,500. Costs by system are on [[guide:hvac-replacement-cost-by-system]]. [[homeguide-hvac]] [[angi-hvac]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices an HVAC change-out with no new ductwork at $5,000–$11,000, an installation with ductwork at $7,000–$16,000, and an installation with add-ons such as zoning, a humidifier, or a UV filter at $9,500–$18,500. A quote only makes sense next to the package it describes. [[homeguide-hvac]]",
    },
    { type: "h2", text: "HVAC quote checklist" },
    {
      type: "table",
      caption: "Lines an HVAC quote should show, with published prices",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Equipment", "Make and model numbers of each unit, indoor and outdoor", "HomeGuide: unit $4,000–$8,000 in a change-out"],
        ["Size", "Tons or BTU, and whether a load calculation was done", "HomeGuide: 3 ton AC system installed $3,000–$6,500"],
        ["Efficiency", "SEER2, HSPF2, or AFUE ratings", "Not priced; higher-SEER units cost more"],
        ["Installation labor", "Its own line", "HomeGuide: $1,000–$3,000"],
        ["Ductwork", "Replaced, repaired, or reused", "HomeGuide: replacement $1,400–$5,600; new ducts $2,400–$6,600"],
        ["Thermostat", "Included, and which model", "HomeGuide $140–$350; Angi $120–$260"],
        ["Removal of old equipment", "Including refrigerant disposal", "HomeGuide: $100–$200"],
        ["Permit", "Who pulls it, and the fee", "HomeGuide $100–$250 for replacement; Angi $250–$400"],
        ["Warranties", "Manufacturer and labor warranties, separately", "HomeGuide: extended warranties $200–$800"],
      ],
    },
    { type: "h2", text: "Sizing and efficiency" },
    {
      type: "ul",
      items: [
        "Ask how the size was chosen. DOE says to size from a Manual J load calculation rather than a square-foot rule. [[doe-consumer-heating-cooling]]",
        "Check the ratings against the federal minimums. Since January 1, 2023, a split-system air conditioner under 45,000 Btu/hr needs 13.4 SEER2 in the North and 14.3 SEER2 in the Southeast and Southwest, and a split-system heat pump needs 14.3 SEER2 and 7.5 HSPF2. [[doe-cac-2023-faq]]",
        "Ask which refrigerant the new equipment uses. EPA's rule bars installing new residential systems that use refrigerant with a global warming potential of 700 or higher, effective January 1, 2025, with an exception for systems whose specified components were all made or imported before that date. [[epa-hfc-technology-transitions]]",
      ],
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No model numbers, so the bids cannot be matched to the same equipment.",
        "A size chosen without a load calculation, or a larger size than the old system with no reason given. [[doe-consumer-heating-cooling]]",
        "Ductwork not mentioned. HomeGuide says to choose a change-out only when the ductwork is in excellent condition, and that most ducts need work when you replace a system more than 15 years old. [[homeguide-hvac]]",
        "Only one warranty named. HomeGuide says manufacturer warranties run 5 to 10+ years and contractor labor warranties 1 to 5 years. [[homeguide-heat-pump]]",
        "A federal tax credit offered as a discount. The IRS says the Energy Efficient Home Improvement Credit ended for property placed in service after December 31, 2025. [[guide:hvac-replacement-cost-by-system]]",
      ],
    },
    { type: "h2", text: "Permits" },
    {
      type: "p",
      text: "Permit fees vary by city. HomeGuide lists $100–$250 for an HVAC replacement, and Angi lists $250–$400. Two 2026 city schedules are lower: Defiance, Ohio, lists $40 each for furnace, air conditioner, or heat pump replacement plus a 1 percent state surcharge, and Apple Valley, Minnesota, lists $87.41 for an existing residential furnace, A/C, or mini split. [[homeguide-hvac]] [[angi-hvac]] [[defiance-hvac-fees-2026]] [[applevalley-fees-2026]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the bid on the [[tool:quote-checker|quote checker]] to compare it with a materials subtotal and a separate labor range. Then compare the package with the system prices on [[guide:hvac-replacement-cost-by-system]], and use the short version on [[guide:checklists|planning checklists]]. The general method is on [[guide:how-to-read-a-quote]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. BuildItCost figures are AI-assisted planning estimates, not quotes.",
    },
  ],
}

const bathroomQuote: GuideDef = {
  slug: "what-to-look-for-in-a-bathroom-remodel-quote",
  title: "What to look for in a bathroom remodel quote",
  description:
    "What a bathroom remodel quote should itemize: demolition, plumbing, waterproofing, tile labor, fixture allowances, permits, and contingency, with prices.",
  dek: "A bathroom quote can be $3,000 or $80,000 depending on the scope it describes. This page lists the lines a bathroom remodel bid should show, the published price for each, the lines that are often missing, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["bathroom"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["bathroom-remodel-cost-breakdown", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-bathroom", "angi-bathroom", "cvv-2025-bath-midrange", "bls-oews-plumbers", "bls-oews-tile-setters"],
  faq: [
    {
      question: "What should a bathroom remodel quote include?",
      answer:
        "The scope, demolition and haul-away, plumbing and electrical work, waterproofing, tile and tile labor, each fixture with its allowance, the permit, and a payment schedule. HomeGuide recommends a 10%–20% contingency. [[homeguide-bathroom]]",
    },
    {
      question: "How much of a bathroom remodel is labor?",
      answer:
        "Angi says labor is 40%–65% of a bathroom remodel budget. HomeGuide says a general contractor charges 10%–20% of the project or $50–$150 an hour, a plumber $75–$150 an hour, and an electrician $50–$130 an hour. [[angi-bathroom]] [[homeguide-bathroom]]",
    },
    {
      question: "How much does a bathroom remodel cost?",
      answer:
        "Angi says the national average is $12,158, with a project-scope table from $3,000 for a minor remodel to $80,000 for a full one. HomeGuide says $3,500–$25,000+ for an average-sized bathroom. The scopes side by side are on [[guide:bathroom-remodel-cost-breakdown]]. [[angi-bathroom]] [[homeguide-bathroom]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "Start by naming the scope. HomeGuide's June 20, 2025 bathroom guide splits a 35 to 50 sq ft bathroom into minor or cosmetic at $3,500–$7,500, partial at $5,300–$15,000, and full at $8,800–$25,000+. Angi's October 27, 2026 guide runs from $3,000 for a minor remodel to $80,000 for a full one. Ask each quote which of those jobs it describes. [[homeguide-bathroom]] [[angi-bathroom]]",
    },
    { type: "h2", text: "Lines a bathroom remodel quote should show" },
    {
      type: "table",
      caption: "Bathroom remodel line items, installed, as printed by HomeGuide and Angi",
      headers: ["Line", "HomeGuide", "Angi"],
      rows: [
        ["Demolition and haul-away", "$600–$2,000", "$1,000–$2,300, plus $100–$800 to haul debris"],
        ["Bathtub replacement", "$800–$4,600", "$2,000–$9,400"],
        ["Shower", "$1,000–$15,000 to install", "$8,200 average; prefab kit $600–$1,800; walk-in $4,200–$8,500"],
        ["Shower pan replacement", "$500–$3,500", "Not priced"],
        ["Vanity or cabinets", "$400–$4,000", "$200–$600 per unit on average"],
        ["Sink", "$280–$1,200 to install", "$250–$675 midrange"],
        ["Faucet", "$150–$600", "$170–$360"],
        ["Toilet", "$350–$800 to install", "$375 average for midrange"],
        ["Wall and floor tile", "$400–$8,000 tiling; flooring $200–$800", "Tile $10–$50 per sq ft installed"],
        ["Exhaust fan and light", "Fan $150–$550; lighting $70–$300", "Vent fan with light $400; light fixture $200–$600"],
        ["Plumbing", "Plumber $75–$150 an hour", "Plumbing updates average $800; rough-in for a new bath averages $7,000"],
        ["Permit", "Not priced", "$100–$1,000"],
      ],
    },
    {
      type: "p",
      text: "Source for each column: HomeGuide, June 20, 2025, and Angi, October 27, 2026. Angi says changing the floor plan adds about $5,000 for plumbing and electrical modifications. [[homeguide-bathroom]] [[angi-bathroom]]",
    },
    { type: "h2", text: "Allowances and labor" },
    {
      type: "ul",
      items: [
        "If the quote uses allowances for the vanity, fixtures, or tile, ask what each allowance buys, and what happens if you choose something that costs more.",
        "Ask for labor as its own line, separate from materials. Angi puts labor at 40%–65% of a bathroom remodel budget. [[angi-bathroom]]",
        "For a check on labor, the Bureau of Labor Statistics' national median wage is $30.67 an hour for plumbers and $26.77 for tile and stone setters (May 2025). Those are wages, not contractor billing rates. [[bls-oews-plumbers]] [[bls-oews-tile-setters]]",
        "A materials list for a full bath, with tile, waterproofing, and fixtures, is on [[guide:bathroom-remodel-cost-breakdown]]. Count tile in the [[tool:tile-flooring-calculator|tile flooring calculator]].",
      ],
    },
    { type: "h2", text: "Common omissions" },
    {
      type: "ul",
      items: [
        "Demolition and debris haul-away, which Angi prices separately at $1,000–$2,300 and $100–$800. [[angi-bathroom]]",
        "The shower pan or tub base. HomeGuide prices a shower pan replacement at $500–$3,500. [[homeguide-bathroom]]",
        "The permit. Angi lists $100–$1,000, and HomeGuide says structural changes, major plumbing or electrical work, and moved fixtures almost always need approval. [[angi-bathroom]] [[homeguide-bathroom]]",
        "Rot or water damage found after demolition. Ask how that work is priced before the job starts.",
        "A contingency. HomeGuide recommends 10%–20%. [[homeguide-bathroom]]",
      ],
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the bid, with bathroom remodel preselected, on the [[tool:quote-checker|quote checker]]: it compares the bid with a materials subtotal and a separate labor range. Price your own bathroom on [[hub:bathroom-remodel-cost|the bathroom remodel cost estimator]], and see the general method on [[guide:how-to-read-a-quote]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. BuildItCost figures are AI-assisted planning estimates, not quotes.",
    },
  ],
}

const kitchenQuote: GuideDef = {
  slug: "what-to-look-for-in-a-kitchen-remodel-quote",
  title: "What to look for in a kitchen remodel quote",
  description:
    "What a kitchen remodel quote should itemize: cabinet and countertop allowances, labor, appliances, plumbing and electrical, permits, and payment schedule.",
  dek: "A kitchen quote is a stack of allowances and trade lines. This page lists what a kitchen remodel bid should show, the published price for each line, the lines that are often missing, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["kitchen"],
  toolSlugs: ["kitchen-remodel-cost-calculator"],
  related: ["kitchen-remodel-cost-breakdown", "10x10-kitchen-remodel-cost", "countertop-cost-by-material", "how-to-read-a-quote"],
  sources: ["homeguide-kitchen", "angi-kitchen", "homeguide-countertops", "bls-oews-carpenters", "bls-oews-plumbers", "bls-oews-electricians"],
  faq: [
    {
      question: "What should a kitchen remodel quote include?",
      answer:
        "The cabinet line and linear feet, the countertop material and cutouts, appliances and their installation, sink and faucet, flooring, electrical and plumbing work, demolition, the permit, and a payment schedule. HomeGuide says most contractor bids include permit fees. [[homeguide-kitchen]]",
    },
    {
      question: "How much of a kitchen remodel is labor?",
      answer:
        "Angi says labor is typically 25% of the total. HomeGuide says $2,300–$7,500, typically at least 15%, and lists installation and labor at 15% of a budget. [[angi-kitchen]] [[homeguide-kitchen]]",
    },
    {
      question: "How much does a kitchen remodel cost?",
      answer:
        "HomeGuide says an average kitchen remodel costs $15,000–$50,000. Angi says the national average is $26,994 and most homeowners pay $14,589–$41,617. The scopes side by side are on [[guide:kitchen-remodel-cost-breakdown]]. [[homeguide-kitchen]] [[angi-kitchen]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "Start with the scope. HomeGuide's December 31, 2025 kitchen guide prices a basic or partial remodel at $4,000–$18,000, an average full remodel in the same layout at $15,000–$50,000, and a high-end or complete remodel, with layout changes and moved plumbing, electrical, or gas, at $50,000–$70,000+. Ask each quote which of those it describes. [[homeguide-kitchen]]",
    },
    { type: "h2", text: "Lines a kitchen remodel quote should show" },
    {
      type: "table",
      caption: "Kitchen remodel line items, as printed by HomeGuide and Angi",
      headers: ["Line", "HomeGuide", "Angi"],
      rows: [
        ["Cabinets", "$4,500–$15,000 to replace", "$2,000–$28,000; stock $100–$300 per lin ft"],
        ["Cabinet hardware", "$6–$60 per handle", "Under $100 to above $10,000 in all"],
        ["Countertops", "$1,500–$6,000", "$1,800–$4,400; premium materials to $10,000 or more"],
        ["Backsplash", "$500–$1,700, $10–$50 per sq ft", "$500–$1,500, $15–$40 per sq ft"],
        ["Flooring", "$300–$3,000", "$1,000–$5,000"],
        ["Appliances", "Matching package $2,500–$6,800 installed", "$125–$300 to install an appliance"],
        ["Sink and faucet", "Sink $330–$1,300 installed; faucet $200–$600", "Sink $420 average; faucet $260"],
        ["Electrical", "GFCI outlet $150–$350; electrician $50–$130 an hour", "Outlet $100–$450; panel upgrade $520–$2,000"],
        ["Plumbing and gas", "New pipes $450–$1,800 per fixture; gas line $350–$2,000", "Relocating a gas line $375–$750"],
        ["Demolition", "$500–$2,500, or $5.00–$12.50 per sq ft", "Not priced"],
        ["Permits", "$500–$1,500", "$460–$2,770"],
      ],
    },
    { type: "h2", text: "Allowances and labor" },
    {
      type: "ul",
      items: [
        "Separate cabinet and countertop allowances from installation labor, so each can be compared. HomeGuide's budget table gives cabinets and shelving 25%, and Angi says cabinets can be 40% or more of the budget. [[homeguide-kitchen]] [[angi-kitchen]]",
        "For countertops, check the cutouts and edges: HomeGuide lists a sink cutout at $100–$300, a cooktop cutout at $120–$400, and upgraded edge profiles at $10–$60 per lin ft. [[homeguide-countertops]]",
        "For a check on labor, the Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters, $30.67 for plumbers, and $30.38 for electricians (May 2025). Those are wages, not contractor billing rates. [[bls-oews-carpenters]] [[bls-oews-plumbers]] [[bls-oews-electricians]]",
        "Add labor, permits, and a contingency to a materials list with the [[tool:kitchen-remodel-cost-calculator|kitchen remodel cost calculator]]. One kitchen priced line by line is on [[guide:10x10-kitchen-remodel-cost|the 10x10 kitchen remodel sample job]].",
      ],
    },
    { type: "h2", text: "Common omissions" },
    {
      type: "ul",
      items: [
        "Appliance installation. Angi prices it at $125–$300 per appliance. [[angi-kitchen]]",
        "Cabinet hardware, which can be priced separately or left to the homeowner. [[homeguide-kitchen]]",
        "Demolition and haul-away of the old kitchen. HomeGuide prices demolition at $500–$2,500. [[homeguide-kitchen]]",
        "Electrical work behind the walls, such as new circuits or a panel upgrade. Angi lists a panel upgrade at $520–$2,000. [[angi-kitchen]]",
        "Range venting, plumbing or gas hookups, and flooring under new cabinets or an island. Ask whether each is included or not needed.",
        "The permit. HomeGuide says $500–$1,500, and Angi $460–$2,770. [[homeguide-kitchen]] [[angi-kitchen]]",
      ],
    },
    { type: "h2", text: "Payment schedule" },
    {
      type: "p",
      text: "Get the payment schedule in the quote. The hiring notes on the cost pages say not to pay the last dollar before the work is finished, and to compare at least three bids. Angi notes that custom cabinets can take 6 to 8 weeks to build, so ask how the schedule handles lead times. [[angi-kitchen]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the bid, with kitchen remodel preselected, on the [[tool:quote-checker|quote checker]]: it compares the bid with a materials subtotal and a separate labor range. Price your own kitchen on [[hub:kitchen-remodel-cost|the kitchen remodel cost estimator]], and see the general method on [[guide:how-to-read-a-quote]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. BuildItCost figures are AI-assisted planning estimates, not quotes.",
    },
  ],
}

const siding: GuideDef = {
  slug: "vinyl-vs-fiber-cement-siding-cost",
  title: "Vinyl vs fiber cement siding cost",
  description:
    "Vinyl vs fiber cement siding cost per sq ft and by house size, with labor share, removal, painting and upkeep, lifespan, and fire and climate tradeoffs.",
  dek: "Vinyl and fiber cement are priced per square foot of siding, and the gap is mostly labor and upkeep. This page puts HomeGuide's published ranges side by side, by square foot and by house size, then compares maintenance, lifespan, fire, and climate.",
  updated: UPDATED,
  projectTypes: ["siding"],
  toolSlugs: ["siding-calculator"],
  related: ["how-to-read-a-quote", "permit-basics", "home-project-cost-report"],
  sources: ["homeguide-siding", "homeguide-vinyl-siding", "homeguide-fiber-cement-siding", "cvv-2025", "vsi-install-manual"],
  faq: [
    {
      question: "Is fiber cement siding more expensive than vinyl?",
      answer:
        "Yes, on HomeGuide's pages. Vinyl siding is $4–$12 per sq ft installed, and fiber cement is $6–$15. HomeGuide's fiber cement guide says fiber cement is 2 to 3 times more expensive than vinyl siding. [[homeguide-vinyl-siding]] [[homeguide-fiber-cement-siding]]",
    },
    {
      question: "How much does it cost to side a 1,500 sq ft house?",
      answer:
        "HomeGuide's vinyl siding guide lists a 1,500 sq ft house, about 1,200 sq ft of siding, at $4,800–$14,400. Its fiber cement guide lists a 1,500 sq ft house at $7,200–$18,000. Its general siding guide lists a 1,500 sq ft house at $6,000–$19,500 across materials. [[homeguide-vinyl-siding]] [[homeguide-fiber-cement-siding]] [[homeguide-siding]]",
    },
    {
      question: "Which lasts longer, vinyl or fiber cement siding?",
      answer:
        "HomeGuide's siding guide lists vinyl at 30–40 years and fiber cement at 50–75 years. Its fiber cement guide says fiber cement lasts 50 to 100 years when professionally installed and well maintained, and should be repainted every 10 to 15 years. [[homeguide-siding]] [[homeguide-fiber-cement-siding]]",
    },
    {
      question: "Is fiber cement siding fire resistant?",
      answer:
        "HomeGuide's fiber cement guide lists a Class A fire rating among its pros and calls it ideal for areas prone to wildfires. Its vinyl siding guide lists cracking in extreme cold and melting in extreme heat among vinyl's cons. [[homeguide-fiber-cement-siding]] [[homeguide-vinyl-siding]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's October 29, 2025 siding guide prices vinyl at $4–$12 per sq ft installed and fiber cement at $6–$15. Its vinyl siding guide, January 28, 2025, gives the same $4–$12, and its fiber cement guide, June 23, 2025, gives the same $6–$15. Count squares for your own walls in the [[tool:siding-calculator|siding calculator]], and see the materials list on [[hub:siding-cost|siding cost]]. [[homeguide-siding]] [[homeguide-vinyl-siding]] [[homeguide-fiber-cement-siding]]",
    },
    { type: "h2", text: "Side by side" },
    {
      type: "table",
      caption: "Vinyl and fiber cement siding, published figures from HomeGuide",
      headers: ["", "Vinyl", "Fiber cement"],
      rows: [
        ["Installed, per sq ft", "$4–$12", "$6–$15"],
        ["Materials, per sq ft", "Not split out", "$2–$6"],
        ["Labor, per sq ft", "$2–$6", "$4–$9"],
        ["Labor share of the total", "About 50%", "About two-thirds"],
        ["Old siding removal", "$0.70–$2.00 per sq ft", "$0.70–$2.00 per sq ft"],
        ["Lifespan", "30–40 years", "50–75 years on the siding guide; 50 to 100 years on the fiber cement guide"],
        ["Weight", "Not stated", "2.5 pounds per sq ft"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide says labor makes up around 50% of a vinyl siding project, and that fiber cement labor accounts for about two-thirds of the total. It says fiber cement typically requires two workers when handling due to its weight, and specialized tools to install. [[homeguide-vinyl-siding]] [[homeguide-fiber-cement-siding]]",
    },
    { type: "h2", text: "By house size" },
    {
      type: "table",
      caption: "Installed siding cost by house size, HomeGuide vinyl and fiber cement guides",
      headers: ["House size", "Vinyl", "Vinyl siding area", "Fiber cement", "Fiber cement siding area"],
      rows: [
        ["1,200 sq ft", "$4,000–$12,000", "1,000 sq ft", "$6,000–$15,000", "1,000 sq ft"],
        ["1,500 sq ft", "$4,800–$14,400", "1,200 sq ft", "$7,200–$18,000", "1,200 sq ft"],
        ["1,800 sq ft", "$6,000–$18,000", "1,500 sq ft", "$9,000–$22,500", "1,500 sq ft"],
        ["2,000 sq ft", "$6,800–$20,400", "1,700 sq ft", "$10,200–$25,500", "1,700 sq ft"],
        ["2,500 sq ft", "$8,400–$25,200", "2,100 sq ft", "$12,600–$31,500", "2,100 sq ft"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide's vinyl siding guide notes that siding area can vary significantly depending on the house design and number of windows. The 2025 Cost vs. Value report prices siding replacement for its own job at $17,950 for vinyl and $21,485 for fiber cement, nationally. [[homeguide-vinyl-siding]] [[cvv-2025]]",
    },
    { type: "h2", text: "Maintenance over time" },
    {
      type: "ul",
      items: [
        "Vinyl: HomeGuide says vinyl requires minimal maintenance compared with most other siding materials, and should be cleaned at least once a year. Painting vinyl siding costs $1–$3 per sq ft, but may void the manufacturer's warranty. [[homeguide-vinyl-siding]]",
        "Fiber cement: HomeGuide says to repaint every 10 to 15 years, or sooner if needed. Exterior house painting costs $1.50–$5.00 per sq ft, or $3,000–$10,000 for an average home, and pre-primed fiber cement should be painted as soon as possible after installation. Fiber cement repair costs $4–$12 per sq ft. [[homeguide-fiber-cement-siding]]",
        "Neither page prices a 20-year maintenance total, so this page does not add one. Compare the repaint cycle with the installed price difference for your house size.",
      ],
    },
    { type: "h2", text: "Climate, fire, and impact" },
    {
      type: "ul",
      items: [
        "Vinyl: HomeGuide lists fading in direct sunlight, and cracking in extreme cold or melting in extreme heat, among the cons. It says thicker, premium vinyl costs up to twice as much as basic builder's grade and withstands extreme temperatures better. [[homeguide-vinyl-siding]]",
        "Fiber cement: HomeGuide lists suitability for all climates, a Class A fire rating, and resistance to fire, moisture, warping, termites, impact, and rot among the pros. Among the cons, it lists heavier weight, a tendency to crack if mishandled, and the need for eye, nose, and mouth protection when cutting. [[homeguide-fiber-cement-siding]]",
        "Installation details for vinyl, including clearances and fastening, are in the Vinyl Siding Institute installation manual. [[vsi-install-manual]]",
      ],
    },
    { type: "h2", text: "Other lines on a siding quote" },
    {
      type: "ul",
      items: [
        "Old siding removal, $0.70–$2.00 per sq ft. HomeGuide says to confirm the estimate includes disposal. [[homeguide-vinyl-siding]]",
        "Permits, $500–$2,000 for siding replacement projects, depending on the size and location. [[homeguide-fiber-cement-siding]]",
        "Soffit and fascia replacement, $9–$34 per linear foot. [[homeguide-fiber-cement-siding]]",
        "Compare a bid on the [[tool:quote-checker|quote checker]], and see [[guide:how-to-read-a-quote]].",
      ],
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. BuildItCost figures are AI-assisted planning estimates, not quotes.",
    },
  ],
}

const basementPermit: GuideDef = {
  slug: "basement-finishing-permit-and-code-guide",
  title: "Basement finishing permit and code guide",
  description:
    "Do you need a permit to finish a basement? Published permit fees, the egress window rules, ceiling height, and the resale risk of unpermitted work.",
  dek: "Finishing a basement turns unfinished space into rooms, and that usually means a permit, inspections, and an emergency exit. This page gathers what published sources say about basement permits and the code points that change the cost, and points to the local office that decides.",
  updated: UPDATED,
  projectTypes: ["basement", "addition"],
  toolSlugs: ["drywall-calculator"],
  related: ["permit-basics", "basement-egress-window-cost", "1000-sq-ft-basement-finishing-cost", "drywall-cost-and-quantities"],
  sources: ["homeguide-basement-remodel", "homeguide-drywall", "homeguide-egress", "boulder-egress", "irc-r105-island", "maplewood-fees-2026", "harrison-fees-2026", "salina-fees-2026", "crete-permit"],
  faq: [
    {
      question: "Do I need a permit to finish a basement?",
      answer:
        "Usually, yes. HomeGuide says you need a permit to remodel a basement. Its drywall guide says replacing existing drywall does not need a permit, but new walls, a basement, or an attic finish does. Your city adopts its own rules, so confirm with your building department. [[homeguide-basement-remodel]] [[homeguide-drywall]]",
    },
    {
      question: "How much is a permit to finish a basement?",
      answer:
        "HomeGuide says building permits cost $500–$2,000 for structural projects, and its drywall guide says $50–$400 when a drywall permit applies. For an egress window, four 2026 city schedules list flat fees of $65–$145. Fees are set city by city. [[homeguide-basement-remodel]] [[homeguide-drywall]] [[maplewood-fees-2026]]",
    },
    {
      question: "Does a finished basement need an egress window?",
      answer:
        "HomeGuide says all basement living areas need some type of egress window or emergency exit. Boulder County's handout, quoting the 2021 IRC, requires at least 5.7 sq ft of net clear opening, at least 24 inches of clear height, at least 20 inches of clear width, and a sill no more than 44 inches above the floor. [[homeguide-basement-remodel]] [[boulder-egress]]",
    },
    {
      question: "What happens if I finish a basement without a permit?",
      answer:
        "HomeGuide says remodeling without a permit is not safe and can affect your home's resale value. Ask your building department how unpermitted work is handled locally. [[homeguide-basement-remodel]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's basement remodel guide says, \"Yes, you need a permit to remodel a basement,\" and that building permits cost $500–$2,000 when structural changes are involved. Its drywall guide says replacing existing drywall does not need a permit, and that new walls, a basement, or an attic finish does. Permit rules are adopted locally, so the answer for your house comes from your building department. The general approach is on [[guide:permit-basics]]. [[homeguide-basement-remodel]] [[homeguide-drywall]]",
    },
    { type: "h2", text: "Why finishing work is not exempt" },
    {
      type: "p",
      text: "Section R105.2 of the 2021 International Residential Code, as Island County, Washington prints it, lists work exempt from a building permit. The finish-work item covers \"painting, papering, tiling, carpeting, cabinets, counter tops and similar finish work.\" It does not list framing, new wiring, or plumbing. The same section says an exemption does not grant authorization for work done in violation of the code. Cities can amend this list. [[irc-r105-island]]",
    },
    { type: "h2", text: "Published permit fees" },
    {
      type: "table",
      caption: "Permit and planning costs from published sources",
      headers: ["Item", "Published cost", "Source"],
      rows: [
        ["Building permit, structural projects", "$500–$2,000", "[[homeguide-basement-remodel|HomeGuide basement remodel]]"],
        ["Permit when a drywall permit applies", "$50–$400", "[[homeguide-drywall|HomeGuide drywall]]"],
        ["Blueprint plans", "$100–$1,500", "[[homeguide-basement-remodel|HomeGuide basement remodel]]"],
        ["Egress window permit", "$145 Maplewood, MN; $100 Village of Harrison, WI; $65 Salina, KS; $65 per window Crete, NE", "2026 city schedules"],
        ["Egress window permit, HomeGuide", "$200–$500+", "[[homeguide-egress|HomeGuide egress window]]"],
      ],
    },
    {
      type: "p",
      text: "Maplewood's schedule says a typical permit also carries plan review and a state surcharge. The four egress fees are all lower than HomeGuide's $200–$500+, which shows how much fees vary by city. [[maplewood-fees-2026]] [[harrison-fees-2026]] [[salina-fees-2026]] [[crete-permit]] [[homeguide-egress]]",
    },
    { type: "h2", text: "Code points that change the cost" },
    {
      type: "ul",
      items: [
        "Egress. Boulder County's handout quotes 2021 IRC section R310: at least 5.7 sq ft of net clear area (5 sq ft at grade floor level), at least 24 inches of clear height, at least 20 inches of clear width, and a sill no more than 44 inches above the floor. Boulder County also requires a foundation wall cut for an egress window to be designed or inspected by a licensed design professional. HomeGuide puts an egress window at $6,000–$8,000 installed. The parts are priced on [[guide:basement-egress-window-cost]]. [[boulder-egress]] [[homeguide-egress]]",
        "Ceiling height. HomeGuide says a basement must be at least 7 to 8 feet tall to be considered a living space, and that lowering a basement floor costs $50–$100 per sq ft. [[homeguide-basement-remodel]]",
        "Moisture. HomeGuide says radon testing costs $125–$400 and a mold inspection costs $300–$650, and it lists waterproofing at $1,900–$6,300. [[homeguide-basement-remodel]]",
        "Smoke and carbon monoxide alarms. These are commonly required in finished basements, but this page does not cite a published price for them. Confirm the requirement with your inspector.",
      ],
    },
    { type: "h2", text: "Inspections" },
    {
      type: "p",
      text: "HomeGuide notes that renovating or remodeling projects may require permits and relevant testing before work begins. Which inspections happen, and when, is set by the local building department, so ask for the inspection list when you pull the permit, and do not cover framing, wiring, or plumbing before the inspection that checks it. Plan the finish with the checklist on [[guide:checklists|the checklists page]], and count drywall in the [[tool:drywall-calculator|drywall calculator]]. [[homeguide-basement-remodel]]",
    },
    { type: "h2", text: "Unpermitted work" },
    {
      type: "p",
      text: "HomeGuide says remodeling without a permit is not safe and can affect your home's resale value. It also says to follow local building codes so the remodeled basement qualifies as a living space. A 1,000 sq ft basement finish, priced line by line, is on [[guide:1000-sq-ft-basement-finishing-cost|the 1,000 sq ft basement finishing sample job]], and a materials list is on [[hub:basement-finishing-cost|basement finishing cost]]. [[homeguide-basement-remodel]]",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. BuildItCost figures are AI-assisted planning estimates, not quotes. This guide is not a substitute for your local building department.",
    },
  ],
}

const whatToLookForInAConcreteQuote: GuideDef = {
  slug: "what-to-look-for-in-a-concrete-quote",
  title: "What to look for in a concrete quote",
  description:
    "A concrete quote checklist for patios, driveways, and slabs: thickness, base, reinforcement, removal, grading, short-load fees, and permits, with prices.",
  dek: "Two concrete quotes can cover the same patio or driveway and still describe different slabs. This checklist lists the lines a concrete bid should show, the published price for each, the extras contractors often leave off, and how to check a live bid.",
  updated: "December 24, 2026",
  projectTypes: ["concrete", "driveway", "patio"],
  toolSlugs: ["concrete-slab", "gravel-calculator"],
  related: ["20x20-concrete-slab-cost", "concrete-patio-cost", "concrete-vs-asphalt-driveway", "plan-a-concrete-slab", "how-to-read-a-quote"],
  sources: [
    "homeguide-concrete-driveway",
    "homeguide-concrete-patio",
    "homeguide-patio",
    "homeguide-concrete-slab",
    "homeguide-concrete",
    "bls-oews-cement",
    "bls-oews-metro-cement-2025",
  ],
  faq: [
    {
      question: "What should a concrete quote include?",
      answer:
        "The size and square footage, the slab thickness, the concrete strength, the base depth, the reinforcement, the finish, and separate lines for removal of the old surface, grading, sealing, and the permit. HomeGuide's concrete slab guide tells homeowners to ask for a line-item quote, and its driveway guide asks whether fiber mesh or rebar will be used and how cracking will be controlled. [[homeguide-concrete-slab]] [[homeguide-concrete-driveway]]",
    },
    {
      question: "How much does a concrete driveway or patio cost?",
      answer:
        "HomeGuide's June 3, 2025 concrete driveway guide prices a concrete driveway at $6–$15 per sq ft, or $2,400–$6,000 for a 20×20. Its July 10, 2025 concrete patio guide prices plain concrete at $4–$12 per sq ft, and its December 23, 2025 patio guide prices poured concrete at $5–$15. Patio ranges by finish are on [[guide:concrete-patio-cost]]. [[homeguide-concrete-driveway]] [[homeguide-concrete-patio]] [[homeguide-patio]]",
    },
    {
      question: "Why is one concrete bid much lower than the others?",
      answer:
        "Often because the scope is thinner. HomeGuide says the lowest bid isn't always the best choice, because contractors offering significantly lower prices might use inferior materials, improper techniques, or have hidden charges that appear later. Check the thickness, the base, the reinforcement, and whether removal and grading are included before comparing totals. [[homeguide-concrete-driveway]]",
    },
    {
      question: "How do I compare two concrete quotes?",
      answer:
        "Put the lines side by side and check that both count the same square footage, thickness, base, and reinforcement. Then enter each total on the [[tool:quote-checker|quote checker]] to compare it with a materials subtotal and a separate labor range. The general method is on [[guide:how-to-read-a-quote]].",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's June 3, 2025 concrete driveway guide prices a concrete driveway at $6–$15 per sq ft installed, and its concrete patio guides price plain or poured concrete at $4–$12 and $5–$15 per sq ft. Those prices assume a standard slab. Removal, grading, reinforcement, and the permit can sit outside them, so a lump-sum quote hides which of those lines are included. [[homeguide-concrete-driveway]] [[homeguide-concrete-patio]] [[homeguide-patio]]",
    },
    { type: "h2", text: "Lines a concrete quote should show" },
    {
      type: "table",
      caption: "Concrete quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Size", "Length, width, and square footage", "Driveway: 20×20 (400 sq ft) $2,400–$6,000"],
        ["Thickness", "4 in or 6 in, and whether edges are thicker", "Driveway: 4 in $6–$15 per sq ft; 6 in $8–$20 per sq ft"],
        ["Concrete and delivery", "Cubic yards ordered, strength (psi), and short-load fees", "Short-load adder, under 10 cu yd: $53 per cu yd"],
        ["Base", "Gravel base depth, compacted or not", "Gravel and sand subbase $10–$20 per cu yd; gravel base $1–$3 per sq ft"],
        ["Reinforcement", "Wire mesh, fiber mesh, or rebar", "Rebar or wire mesh $1–$3 per sq ft"],
        ["Finish", "Broom, exposed aggregate, stained, or stamped", "Patio: broom $6–$13, stamped $9–$30 per sq ft"],
        ["Forms", "Included, or its own line", "Edge forms $2–$3 per lin ft installed"],
        ["Removal of the old surface", "Whether tear-out and haul-away are included", "Old driveway $2–$6 per sq ft; old slab, with disposal, $3–$8 per sq ft"],
        ["Grading", "Included, or its own line", "Driveway grading $3–$8 per sq ft, or $700–$2,500; slab leveling $0.40–$2.00 per sq ft"],
        ["Sealing", "Included, or left to the owner", "$1–$3 per sq ft"],
        ["Permit", "Who pulls it, and whether the fee is included", "Driveway $50–$200; patio $50–$400"],
      ],
    },
    {
      type: "p",
      text: "Thickness is the line most worth checking on a driveway. HomeGuide says a residential concrete driveway should be at least 4 inches thick for standard vehicles, recommends 5 to 6 inches for heavier vehicles like RVs, and says the edges should be 6 to 8 inches. Count the cubic yards behind the thickness in the [[tool:concrete-slab|concrete slab calculator]]. [[homeguide-concrete-driveway]]",
    },
    { type: "h2", text: "Removal, grading, and delivery fees" },
    {
      type: "ul",
      items: [
        "Removal. On a 20×20 driveway, HomeGuide's $2–$6 per sq ft for removing an old driveway is $800–$2,400 (arithmetic on the published rate). Ask whether haul-away is in that line. [[homeguide-concrete-driveway]]",
        "Grading. HomeGuide's driveway guide prices grading at $3–$8 per sq ft or $700–$2,500 on average, and says many driveway contractors include grading in their prices. If one bid includes it and another does not, the totals are not comparable. [[homeguide-concrete-driveway]]",
        "Short loads. HomeGuide adds $53 per cubic yard to a delivery under 10 cubic yards. A 20×20 slab at 4 inches is a 5.5 cubic yard order in BuildItCost's recipe, so the adder is $291.50. [[homeguide-concrete]] [[guide:20x20-concrete-slab-cost]]",
        "Access and scheduling. HomeGuide's concrete price page lists Saturday delivery at $8 per cu yd, delivery past 20 miles from the plant at $9.50 per mile, and pumping with a trailer pump at $15 per cu yd with a $125 minimum. [[homeguide-concrete]] [[guide:concrete-patio-cost]]",
      ],
    },
    { type: "h2", text: "A 20×20 concrete driveway as a benchmark" },
    {
      type: "table",
      caption: "BuildItCost driveway estimate, 20×20 ft (400 sq ft), concrete, 4 in, national price file. Materials, then the site's labor planning range. AI-assisted planning estimates, not quotes",
      headers: ["Tier", "Materials", "Labor range", "Materials plus labor"],
      rows: [
        ["Budget", "$1,782.08", "$1,200–$2,400", "$2,982.08–$4,182.08"],
        ["Mid-range", "$2,049.21", "$2,000–$3,600", "$4,049.21–$5,649.21"],
        ["Premium", "$2,425.59", "$3,200–$5,600", "$5,625.59–$8,025.59"],
      ],
    },
    {
      type: "p",
      text: "The mid-range materials list is $979 of 3,500 psi ready-mix (5.5 cu yd), $291.50 short-load adder, $70 on-site mixing fee, $374.81 of gravel base at about 6 inches, $189 of wire mesh, $121.80 of form boards, and $23.10 of expansion joint. HomeGuide's $2,400–$6,000 for a 20×20 driveway overlaps the budget and mid-range totals. The list does not include removal, grading beyond the base, sealing, or a permit, so add those from the table above if the quote leaves them out. A 20×20 slab priced the same way is on [[guide:20x20-concrete-slab-cost|the 20x20 concrete slab sample job]]. [[homeguide-concrete-driveway]]",
    },
    {
      type: "p",
      text: "To price your own slab and adjust it for your ZIP code, use [[hub:concrete-slab-cost|Load into estimator & adjust for my ZIP]]. The estimator opens with a ZIP field, and a concrete driveway materials list is on [[hub:driveway-cost|the driveway cost page]].",
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide prices concrete driveway labor at $3–$7 per sq ft, poured patio labor at $3–$9 per sq ft, and slab labor at $3–$5 per sq ft, including the forms. On the mid-range 20×20 driveway estimate above, labor is 49%–64% of the combined total. Local labor follows wages: the Bureau of Labor Statistics' national median wage for cement masons and concrete finishers is $27.41 an hour (May 2025), and the metro median is $23.45 in Dallas-Fort Worth-Arlington and $38.95 in Chicago-Naperville-Elgin. Those are wages, not contractor billing rates. [[homeguide-concrete-driveway]] [[homeguide-patio]] [[homeguide-concrete-slab]] [[bls-oews-cement]] [[bls-oews-metro-cement-2025]]",
    },
    { type: "h2", text: "Red flags and common omissions" },
    {
      type: "ul",
      items: [
        "One lump sum with no square footage, thickness, or reinforcement named. HomeGuide's slab guide suggests asking for a line-item quote. [[homeguide-concrete-slab]]",
        "No thickness stated, or a driveway thinner than 4 inches. [[homeguide-concrete-driveway]]",
        "Removal of the old driveway or patio not mentioned, when one is there. [[homeguide-concrete-driveway]] [[homeguide-concrete-slab]]",
        "Grading or the gravel base not mentioned. HomeGuide's patio guide prices installation on ground that is already compacted, level, and draining. [[homeguide-patio]]",
        "No answer on crack control. HomeGuide's driveway questions include “Will you use fiber mesh or rebar reinforcement?” and “How will you control cracking?” [[homeguide-concrete-driveway]]",
        "No permit line. HomeGuide says most residential driveway installations require permits costing $50–$200. [[homeguide-concrete-driveway]]",
        "A large payment asked for up front. HomeGuide says to avoid making large payments up front and not to make the final payment until the job is complete. [[homeguide-concrete-driveway]]",
      ],
    },
    { type: "h2", text: "Put these in writing" },
    {
      type: "ul",
      items: [
        "The size, thickness, and concrete strength or mix design. [[homeguide-concrete-driveway]]",
        "The base depth, the reinforcement, and how joints will be cut. [[homeguide-concrete-driveway]]",
        "Whether removal, haul-away, grading, sealing, and the permit are included. [[homeguide-concrete-slab]]",
        "The warranty on materials and on workmanship, separately. [[homeguide-concrete-driveway]]",
        "The payment schedule. [[homeguide-concrete-driveway]]",
        "Timing: HomeGuide says spring and fall typically offer the best balance of optimal weather conditions and competitive pricing from contractors. [[homeguide-concrete-driveway]]",
      ],
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the concrete bid on the [[tool:quote-checker|quote checker]]: it compares the bid with a materials subtotal and a separate labor range. Pick Concrete for a slab or patio, or Driveway with the concrete option for a drive. Then compare the lines with [[guide:20x20-concrete-slab-cost|the 20x20 concrete slab sample job]] and the patio lines on [[guide:concrete-patio-cost]], check the yards on [[guide:concrete-cost-per-yard]], and review the prep steps on [[guide:plan-a-concrete-slab]]. For a drive, the surface comparison is on [[guide:concrete-vs-asphalt-driveway]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. HomeGuide pages were read on December 24, 2026 or as dated in the repo source list. Any figure BuildItCost calculates, including the 20×20 driveway estimate and the arithmetic on published rates, is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

export const batch1223Guides: GuideDef[] = [kitchen, basement, lvp, painting, slab, windows, roofingQuote, hvacQuote, bathroomQuote, kitchenQuote, whatToLookForInAConcreteQuote, siding, basementPermit]
