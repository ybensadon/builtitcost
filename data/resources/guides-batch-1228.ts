import type { Block, Faq, GuideDef } from "@/data/resources/types"

/**
 * BuildItCost search-validated batch, December 28, 2026: seven sample jobs, four quote guides, and two guides.
 * The 100 ft wood fence sample job from the same list is not in this batch.
 * Every dollar figure is a published range from a cited source, a BuildItCost estimator result, or the
 * BuildItCost price file (November 2026). Calculated figures are labeled as AI-assisted planning estimates.
 */

const UPDATED = "December 28, 2026"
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

const slab = sampleJob({
  slug: "40x60-concrete-slab-cost",
  title: "40x60 concrete slab cost",
  description:
    "Sample job: a 40x60 concrete slab, 2,400 sq ft at 6 inches, with the materials list, labor split, price drivers, and extras quotes leave out.",
  dek: "One shop-scale slab, priced line by line: a 40×60 ft concrete slab, 2,400 sq ft, 6 inches thick, for a shop or pole barn, with a gravel base, vapor barrier, wire mesh, and forms. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["concrete"],
  toolSlugs: ["concrete-slab", "gravel-calculator", "concrete-footing"],
  related: ["20x20-concrete-slab-cost", "concrete-cost-per-yard", "plan-a-concrete-slab", "what-to-look-for-in-a-concrete-quote"],
  sources: ["homeguide-concrete-slab", "homeguide-concrete", "bls-oews-cement", "bls-oews-metro-cement-2025"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 3, 2026 concrete slab guide prices a slab at $6–$12 per sq ft installed, and a 6 inch slab at $8–$10. Its size table stops at 40×40, 1,600 sq ft, at $9,600–$19,200. A 40×60 slab is 2,400 sq ft. Multiplying that area by $6–$12 is $14,400–$28,800, and by the 4 inch $6–$8 rate is $14,400–$19,200. Those products are arithmetic on the published rates, not totals HomeGuide printed. This page takes one 6 inch shop slab and shows where the money goes. A smaller garage slab is on [[guide:20x20-concrete-slab-cost]]. [[homeguide-concrete-slab]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "A 6 inch slab: 2,400 sq ft at 6 inches is 44.4 cubic yards, and the order is 48 cubic yards with 8% waste, rounded up to a quarter yard.",
        "Ready-mix delivery. The load is over 10 cubic yards, so the short-load adder on the 20×20 sample does not apply to this pour.",
        "About 4 inches of compacted gravel base, a vapor barrier, and 6×6 welded wire mesh.",
        "Form boards, form stakes, and an expansion joint where the slab meets a building or an existing slab.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 40×60 ft slab and the 6 inch slab option already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:concrete-slab-cost|the concrete slab cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's slab estimate for a 40×60 ft slab at 6 inches lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost slab estimate, 40×60 ft (2,400 sq ft), 6 in slab, materials and labor, national",
  tiers: [
    [10346.07, 9600, 16800],
    [12300.06, 14400, 26400],
    [15151.67, 21600, 36000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $12,300.06 and labor is $14,400–$26,400, so labor is 54%–68% of the combined total. HomeGuide says labor makes up 40%–50% of a concrete slab's total cost and materials the remaining 50%–60%, and it prices slab labor at $3–$5 per sq ft, which is $7,200–$12,000 for 2,400 sq ft. The mid-range combined total, $26,700.06–$38,700.06, sits above the $14,400–$28,800 arithmetic on HomeGuide's $6–$12 rate, partly because this sample is 6 inches and the labor range is the estimator's own. Treat the published rates as the check on a quote, and the list below as the count of what is being bought. [[homeguide-concrete-slab]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $27.41 an hour for cement masons and concrete finishers (May 2025). The metro median is $23.45 in Dallas-Fort Worth-Arlington and $38.95 in Chicago-Naperville-Elgin. Those are wages, not contractor billing rates. [[bls-oews-cement]] [[bls-oews-metro-cement-2025]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's slab materials recipe for a 40×60 ft slab at 6 inches, priced from the " + FILE + ". Waste is included, and rolls are rounded up.",
  materialsCaption: "Materials for a 40×60 ft concrete slab, 6 in thick. " + FILE + ".",
  materials: [
    ["Ready-mix: 48 cu yd (3,000 psi / 3,500 psi / 4,000 psi with fiber)", "$7,440", "$8,544", "$10,080"],
    ["Crushed gravel base, about 4 in: 32.59 cu yd", "$1,238.52", "$1,499.26", "$1,890.37"],
    ["6×6 wire mesh: 18 rolls, 2,700 sq ft", "$864", "$1,134", "$1,485"],
    ["Vapor barrier: 7 rolls, 2,800 sq ft (6 mil / 10 mil / 15 mil)", "$448", "$672", "$1,064"],
    ["Form boards: 210 lin ft", "$241.50", "$304.50", "$388.50"],
    ["Form stakes: 55", "$60.50", "$77", "$143"],
    ["Expansion joint: 63 lin ft", "$53.55", "$69.30", "$100.80"],
    ["Materials total", "$10,346.07", "$12,300.06", "$15,151.67"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Ready-mix is the largest line at every tier: $8,544 of $12,300.06 at mid-range. HomeGuide says many installers charge by the cubic yard, and that a yard covers about 81 sq ft of a 4 inch slab. This 6 inch sample uses more yards than that 4 inch rule. The CSV plan for this page named rebar or wire mesh; BuildItCost's slab recipe uses welded wire mesh, so that is what the list shows. HomeGuide lists wire mesh, steel rebar, a vapor barrier, and thicker edges as reinforcement that large slabs may need. Count yards with the [[tool:concrete-slab|concrete slab calculator]]. A thickened edge or a perimeter footing is a separate count in the [[tool:concrete-footing|concrete footing calculator]]. [[homeguide-concrete-slab]] [[homeguide-concrete]]",
    },
  ],
  drivers: [
    "Thickness. HomeGuide prices a 4 inch slab at $6–$8 per sq ft installed and a 6 inch slab at $8–$10. A shop or pole-barn floor is often specified at 6 inches. This sample uses the 6 inch option. [[homeguide-concrete-slab]]",
    "Site prep and grading. HomeGuide prices leveling or regrading at $0.40–$2.00 per sq ft, or $500–$1,000 to even out a small yard or patio area. A 2,400 sq ft pad is not a small area, so ask how the quote prices excavation. [[homeguide-concrete-slab]]",
    "Access, including a pump truck. HomeGuide says installers may charge more for areas that are difficult to access, and that special equipment for grading or pouring in hard-to-reach areas may increase labor costs. A pump is one of those equipment lines when the truck cannot reach the forms. [[homeguide-concrete-slab]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a concrete slab quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Leveling or regrading", "$0.40–$2.00 per sq ft, or $500–$1,000 for a small area"],
    ["Gravel base", "$1–$3 per sq ft, or $10–$50 per ton"],
    ["Concrete sealing", "$1–$3 per sq ft"],
    ["Removing an old slab, with disposal", "$3–$8 per sq ft"],
    ["Reinforcement: mesh, rebar, vapor barrier, thicker edges", "Named as extras; not given a separate installed price"],
    ["Saturday delivery", "$8 per cu yd"],
    ["Delivery past 20 miles from the plant", "$9.50 per mile"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide's slab questions include \"What kind of site prep will this project require?\", \"How thick does the slab need to be?\", and \"Will we need to reinforce the concrete?\" Ask each bidder to say in writing whether excavation, a perimeter footing or thickened edge, the permit, and sealing are included. Compare a bid on the [[tool:quote-checker|quote checker]]. What a concrete bid should itemize is on [[guide:what-to-look-for-in-a-concrete-quote]]. [[homeguide-concrete-slab]]",
    },
  ],
  writing: [
    "The size, the thickness, and the concrete strength. [[homeguide-concrete-slab]]",
    "The base depth, the reinforcement, and how joints will be cut.",
    "Whether excavation, a thickened edge or footing, sealing, and the permit are included. [[homeguide-concrete-slab]]",
    "How access is priced if the truck cannot reach the forms. [[homeguide-concrete-slab]]",
    "The price for your own slab size is on [[hub:concrete-slab-cost|the concrete slab cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 40x60 concrete slab cost?",
      answer:
        "HomeGuide's February 3, 2026 slab guide prices a slab at $6–$12 per sq ft installed and a 6 inch slab at $8–$10. Multiplying 2,400 sq ft by $6–$12 is $14,400–$28,800, and by $8–$10 is $19,200–$24,000. Those products are arithmetic on the published rates. BuildItCost's own estimate for this 6 inch sample, materials plus its labor planning range, is $19,946.07–$27,146.07 at budget, $26,700.06–$38,700.06 at mid-range, and $36,751.67–$51,151.67 at premium. [[homeguide-concrete-slab]]",
    },
    {
      question: "How many yards of concrete does a 40x60 slab need?",
      answer:
        "A 40×60 slab at 6 inches is 44.4 cubic yards before waste. BuildItCost's recipe orders 48 cubic yards with 8% waste. HomeGuide says a cubic yard covers about 81 sq ft of a 4 inch slab, which is a different thickness. Count your own size in the [[tool:concrete-slab|concrete slab calculator]]. [[homeguide-concrete-slab]]",
    },
    {
      question: "Is a 6 inch slab more expensive than a 4 inch slab?",
      answer:
        "Yes, on HomeGuide's thickness table: $6–$8 per sq ft at 4 inches and $8–$10 at 6 inches, installed. A thicker slab uses more concrete. [[homeguide-concrete-slab]]",
    },
    {
      question: "What does a shop slab quote often leave out?",
      answer:
        "Excavation and grading, a perimeter footing or thickened edge, the permit, and sealing. HomeGuide prices grading at $0.40–$2.00 per sq ft and sealing at $1–$3 per sq ft. Ask for those lines in writing. [[homeguide-concrete-slab]]",
    },
  ],
})

const patio = sampleJob({
  slug: "12x12-paver-patio-cost",
  title: "12x12 paver patio cost",
  description:
    "Sample job: a 12x12 paver patio, 144 sq ft, with the materials list, labor split, price drivers, and the extras contractor quotes leave out.",
  dek: "One small patio, priced line by line: a 12×12 ft concrete-paver patio, 144 sq ft, with a compacted gravel base, bedding sand, edge restraint, and polymeric sand. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["patio"],
  toolSlugs: ["paver-calculator", "gravel-calculator"],
  related: ["paver-base-sand-and-cost", "concrete-vs-pavers", "concrete-patio-cost", "how-to-read-a-quote"],
  sources: ["homeguide-patio", "homeguide-concrete-patio", "bls-oews-laborers"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's December 23, 2025 patio guide lists a 12×12 patio, 144 sq ft, at $720–$5,000 installed across all patio materials. The same page prices brick or concrete pavers at $10–$17 per sq ft installed, which is $1,440–$2,448 for 144 sq ft. Its July 10, 2025 concrete patio guide prints a wider paver range of $10–$30. This page takes one 12×12 paver patio and shows where the money goes. How pavers compare with poured concrete is on [[guide:concrete-vs-pavers]]. [[homeguide-patio]] [[homeguide-concrete-patio]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "144 sq ft of pavers, plus 10% waste, bought as 10 bundles covering 160 sq ft.",
        "About 4 inches of compacted gravel base at budget and mid-range, and a deeper base at premium, plus about 1 inch of bedding sand.",
        "Edge restraint around the patio, and polymeric sand for the joints.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 12×12 ft patio already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:paver-patio-cost|the paver patio cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's patio estimate for a 12×12 ft paver patio lists materials from the " + FILE + ", before sales tax and delivery, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost patio estimate, 12×12 ft (144 sq ft), materials and labor, national",
  tiers: [
    [639.78, 864, 1440],
    [1004.66, 1296, 2304],
    [1754.22, 2016, 3456],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $1,004.66 and labor is $1,296–$2,304, so labor is 56%–70% of the combined total. HomeGuide prices paver labor at $6–$10 per sq ft, which is $864–$1,440 for 144 sq ft, and materials at $4–$7. The mid-range combined total, $2,300.66–$3,308.66, sits inside HomeGuide's $1,440–$2,448 arithmetic on the $10–$17 installed rate at the low end and above it at the high end. HomeGuide also says prices per square foot increase slightly for patios less than 200 sq ft because of minimum fees. [[homeguide-patio]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $22.66 an hour for construction laborers (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-laborers]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's patio materials recipe for a 12×12 ft paver patio, priced from the " + FILE + ". Waste is included, and bundles and bags are rounded up.",
  materialsCaption: "Materials for a 12×12 ft paver patio. " + FILE + ".",
  materials: [
    ["Pavers: 10 bundles, 160 sq ft (standard / textured / large-format or permeable)", "$384", "$672", "$1,200"],
    ["Gravel base: 1.96 cu yd", "$74.31", "$89.96", "$170.13"],
    ["Bedding sand: 0.49 cu yd", "$20.53", "$23.47", "$28.36"],
    ["Polymeric sand: 3 bags", "$66", "$84", "$114"],
    ["Edge restraint: 51.84 lin ft", "$82.94", "$119.23", "$217.73"],
    ["Screws: 1 box", "$12", "$16", "$24"],
    ["Materials total", "$639.78", "$1,004.66", "$1,754.22"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Pavers are the largest materials line: $672 of $1,004.66 at mid-range. HomeGuide prices a compacted gravel foundation of 4–10 inches at $2–$5 per sq ft installed, bedding sand at $15–$50 per cubic yard, and edging at $5–$18 per lin ft. Those installed figures include labor the materials list leaves out. Count pavers, base, and sand in the [[tool:paver-calculator|paver calculator]]. How the base is built is on [[guide:paver-base-sand-and-cost]]. [[homeguide-patio]]",
    },
  ],
  drivers: [
    "Paver type. HomeGuide prices brick or concrete pavers at $10–$17 per sq ft installed, permeable pavers at $8–$30, and natural stone at $16–$35. The materials list goes from $384 for standard pavers to $1,200 for large-format or permeable pavers. [[homeguide-patio]]",
    "Excavation and soil. HomeGuide prices leveling or regrading at $0.04–$2.00 per sq ft, and says rocky or difficult ground changes the prep. Its installed patio prices assume ground that is already compacted, level, and well-draining. [[homeguide-patio]]",
    "Pattern complexity. HomeGuide says higher labor fees apply for a semicircle patio or curved borders, because cutting pavers on site takes longer. This sample is a plain rectangle. [[homeguide-patio]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a paver patio quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Compacted gravel base, 4–10 in", "$2–$5 per sq ft installed"],
    ["Edging", "$5–$18 per lin ft"],
    ["Sealant", "$2–$10 per sq ft"],
    ["Removing a damaged paver patio", "$1–$5 per sq ft"],
    ["Leveling or regrading", "$0.04–$2.00 per sq ft"],
    ["Permit, most patios up to 400 sq ft", "$200–$300"],
    ["Precast concrete steps", "$500–$3,000"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide's patio questions include \"How will you prepare the foundation, and how deep will it be?\" and \"Does this bid include all prep work, labor, materials, and cleanup?\" Ask each bidder to say in writing whether haul-away of spoils, the base depth, sealing, and steps or borders are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-patio]]",
    },
  ],
  writing: [
    "The patio size, the paver type, and the pattern.",
    "The base depth, and whether the quoted price assumes ground that is already level. [[homeguide-patio]]",
    "Whether haul-away, sealing, edging, and steps are included. [[homeguide-patio]]",
    "Who pulls the permit, and whether the fee is in the price. [[homeguide-patio]]",
    "The price for your own patio size is on [[hub:paver-patio-cost|the paver patio cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 12x12 paver patio cost?",
      answer:
        "HomeGuide's December 23, 2025 patio guide lists a 12×12 patio at $720–$5,000 across materials, and brick or concrete pavers at $10–$17 per sq ft installed, which is $1,440–$2,448 for 144 sq ft. BuildItCost's own estimate for this sample, materials plus its labor planning range, is $1,503.78–$2,079.78 at budget, $2,300.66–$3,308.66 at mid-range, and $3,770.22–$5,210.22 at premium. [[homeguide-patio]]",
    },
    {
      question: "How many pavers do I need for a 12x12 patio?",
      answer:
        "The patio is 144 sq ft. BuildItCost's recipe adds 10% waste and buys 10 bundles covering 160 sq ft, at about 16 sq ft per bundle. The piece count depends on the face size of the paver you buy. Count it in the [[tool:paver-calculator|paver calculator]].",
    },
    {
      question: "How deep should the base be under a 12x12 paver patio?",
      answer:
        "HomeGuide prices a compacted gravel foundation of 4–10 inches at $2–$5 per sq ft installed. BuildItCost's patio recipe uses 4 inches at budget and mid-range. [[homeguide-patio]]",
    },
  ],
})

const drywall = sampleJob({
  slug: "cost-to-drywall-a-12x12-room",
  title: "Cost to drywall a 12x12 room",
  description:
    "Sample job: drywall for a 12x12 room with an 8 ft ceiling, with the sheet count, labor split, finish level, and extras contractor quotes leave out.",
  dek: "One room, priced line by line: a 12×12 ft room with an 8 ft ceiling, about 528 sq ft of walls and ceiling, hung, taped, and finished. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["drywall"],
  toolSlugs: ["drywall-calculator", "paint-calculator"],
  related: ["drywall-cost-and-quantities", "interior-paint-planning", "how-to-read-a-quote"],
  sources: ["homeguide-drywall", "bls-oews-laborers"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's September 8, 2025 drywall guide prices a 12×12 bedroom at $580–$1,800 installed, for 380–530 sq ft of drywall. It prices drywall at $1.50–$3.50 per sq ft of wall surface, or $30–$70 per sheet hung, taped, and finished. This page takes one 12×12 room with an 8 ft ceiling and shows where the money goes. Installed ranges by room are on [[guide:drywall-cost-and-quantities]]. [[homeguide-drywall]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "Walls and ceiling: a 12×12 room with an 8 ft ceiling is 384 sq ft of wall plus 144 sq ft of ceiling, 528 sq ft before openings.",
        "17 sheets of 4×8 drywall with waste: 1/2 inch at budget and mid-range, and 5/8 inch at premium, which is the usual ceiling option.",
        "Screws, joint compound, tape, corner bead, and primer.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 12×12 ft room and an 8 ft ceiling already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:drywall-cost|the drywall cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's drywall estimate for a 12×12 ft room with an 8 ft ceiling lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost drywall estimate, 12×12 ft room, 8 ft ceiling, materials and labor, national",
  tiers: [
    [357, 871.18, 1451.97],
    [463, 1258.37, 2032.76],
    [633, 1742.36, 2661.95],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $463 and labor is $1,258.37–$2,032.76, so labor is 73%–81% of the combined total. HomeGuide says labor is 65%–75% of a drywall total, and prices labor and finishing at $1.00–$2.70 per sq ft. The mid-range combined total, $1,721.37–$2,495.76, is above HomeGuide's $580–$1,800 for a 12×12 bedroom. The budget total, $1,228.18–$1,808.97, overlaps that published range. Treat the published range as the check on a quote. [[homeguide-drywall]]",
    },
    {
      type: "p",
      text: "HomeGuide says drywall contractors charge $40–$100 per hour. For a wage check, the Bureau of Labor Statistics' national median wage is $22.66 an hour for construction laborers (May 2025). That is a wage, not a contractor billing rate. [[homeguide-drywall]] [[bls-oews-laborers]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's drywall materials recipe for a 12×12 ft room with an 8 ft ceiling, priced from the " + FILE + ". Waste is included, and sheets, buckets, and gallons are rounded up.",
  materialsCaption: "Materials to drywall a 12×12 ft room with an 8 ft ceiling. " + FILE + ".",
  materials: [
    ["Drywall: 17 sheets, 4×8 (1/2 in / 1/2 in lightweight / 5/8 in)", "$238", "$306", "$408"],
    ["Screws: 3 lb", "$24", "$24", "$27"],
    ["Joint compound: 2 buckets, 4.5 gal", "$32", "$36", "$48"],
    ["Tape: 1 roll", "$7", "$8", "$14"],
    ["Corner bead: 5 sticks", "$20", "$25", "$40"],
    ["Primer: 2 gallons", "$36", "$64", "$96"],
    ["Materials total", "$357", "$463", "$633"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "HomeGuide's how-to table says a 12×12 bedroom takes 10–12 sheets for the walls and 12–18 including the ceiling. This list buys 17 sheets, inside the ceiling-included count. HomeGuide prices materials only at $0.50–$0.80 per sq ft, hang-only at $0.85–$1.90, and tape and mud at $0.35–$1.10. Count sheets in the [[tool:drywall-calculator|drywall calculator]]. [[homeguide-drywall]]",
    },
  ],
  drivers: [
    "Finish level. HomeGuide prices a level 4 wall at $1.70–$3.20 per sq ft and a level 5 at $1.75–$3.50, hang included. A higher finish takes more coats and more labor. [[homeguide-drywall]]",
    "Ceiling work. HomeGuide prices a drywall ceiling at $1.50–$3.80 per sq ft, against $1.50–$3.50 for walls. This sample includes the ceiling. [[homeguide-drywall]]",
    "Texture. HomeGuide prices texture as an add-on at $0.80–$2.00 per sq ft. A quote that includes texture is a different job from a smooth finish. [[homeguide-drywall]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a drywall quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Remove old drywall", "$0.50–$2.50 per sq ft added"],
    ["Replace existing drywall, removal and disposal included", "$2.00–$6.00 per sq ft"],
    ["Texture", "$0.80–$2.00 per sq ft"],
    ["Hang only, no tape or finish", "$0.85–$1.90 per sq ft"],
    ["Permit, when a drywall permit applies", "$50–$400"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says replacing existing drywall does not need a permit, and that new walls, a basement, or an attic finish does. Ask each bidder to say in writing whether demo and haul-away, priming, and outlet box extenders are included. Paint after the finish is on [[guide:interior-paint-planning]]. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-drywall]]",
    },
  ],
  writing: [
    "The room size, the ceiling height, and whether the ceiling is included.",
    "The board thickness, and the finish level. [[homeguide-drywall]]",
    "Whether hang, tape, and finish are all in the price, or hang is separate. [[homeguide-drywall]]",
    "Whether demo, haul-away, texture, and primer are included. [[homeguide-drywall]]",
    "The price for your own room is on [[hub:drywall-cost|the drywall cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to drywall a 12x12 room?",
      answer:
        "HomeGuide's September 8, 2025 drywall guide prices a 12×12 bedroom at $580–$1,800 installed. BuildItCost's own estimate for this sample, materials plus its labor planning range, is $1,228.18–$1,808.97 at budget, $1,721.37–$2,495.76 at mid-range, and $2,375.36–$3,294.95 at premium, with the ceiling included. [[homeguide-drywall]]",
    },
    {
      question: "How much drywall do I need for a 12x12 room?",
      answer:
        "HomeGuide says 10–12 sheets for the walls and 12–18 including the ceiling. BuildItCost's recipe buys 17 sheets of 4×8 drywall for walls and ceiling with waste. Count your own room in the [[tool:drywall-calculator|drywall calculator]]. [[homeguide-drywall]]",
    },
    {
      question: "How much of a drywall job is labor?",
      answer:
        "HomeGuide says labor is 65%–75% of the total. On BuildItCost's mid-range estimate for this room, labor is $1,258.37–$2,032.76 against $463 in materials, or 73%–81% of the combined total. [[homeguide-drywall]]",
    },
  ],
})

const heatPump: GuideDef = {
  slug: "3-ton-heat-pump-replacement-cost",
  title: "3 ton heat pump replacement cost",
  description:
    "Sample job: a 3-ton ducted heat pump and air handler replacement, with published ranges, labor split, price drivers, and extras quotes leave out.",
  dek: "One replacement, priced from published ranges: a 3-ton (36,000 BTU) ducted heat pump and air handler for a roughly 1,500–1,800 sq ft home. The equipment lines, the labor share, the lines that move the price, and the extras that quotes often leave out. BuildItCost does not run a separate HVAC materials estimator; the published ranges and the system comparison live on the HVAC replacement guide.",
  updated: UPDATED,
  projectTypes: ["addition"],
  toolSlugs: [],
  related: ["hvac-replacement-cost-by-system", "what-to-look-for-in-an-hvac-quote", "water-heater-replacement-cost", "how-to-read-a-quote"],
  sources: [
    "homeguide-heat-pump",
    "homeguide-hvac",
    "angi-hvac",
    "doe-consumer-heating-cooling",
    "doe-cac-2023-faq",
    "irs-25c",
    "irs-obbb-faq",
    "bls-oews-hvac-mechanics",
  ],
  faq: [
    {
      question: "How much does a 3 ton heat pump replacement cost?",
      answer:
        "HomeGuide's October 30, 2025 heat pump guide prices a 2,000 sq ft home, listed at 3 tons, at $10,000–$20,000+ installed, and a 1,500 sq ft home at 2.5 tons at $8,000–$10,500+. Its HVAC page prices a heat pump at $3,800–$8,200. Angi prices a ducted air-source heat pump at $4,500–$8,000. The pages do not describe the same package, so ask what a quote includes. [[homeguide-heat-pump]] [[homeguide-hvac]] [[angi-hvac]]",
    },
    {
      question: "What size home does a 3 ton heat pump serve?",
      answer:
        "HomeGuide's heat pump table lists 3 tons for a 2,000 sq ft home, 2.5 tons for 1,500 sq ft, and 3.5–4 tons for 2,500 sq ft. The Department of Energy says to size from a Manual J load calculation rather than a square-foot rule. One ton is about 12,000 BTU per hour. [[homeguide-heat-pump]] [[doe-consumer-heating-cooling]]",
    },
    {
      question: "Is there still a federal tax credit for a heat pump?",
      answer:
        "Not for 2026 installs. The IRS says the Section 25C credit ended for property placed in service after December 31, 2025. HomeGuide's October 30, 2025 heat pump page still describes that credit. A 2026 quote should not treat it as a current discount. [[irs-25c]] [[irs-obbb-faq]] [[homeguide-heat-pump]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's October 30, 2025 heat pump guide prices an air-source heat pump at $10,000–$25,000+ installed, including air handler installation. Its size table lists a 2,000 sq ft home at 3 tons and $10,000–$20,000+, and a 1,500 sq ft home at 2.5 tons and $8,000–$10,500+. HomeGuide's HVAC page and Angi print lower heat pump ranges, $3,800–$8,200 and $4,200–$7,600. This page takes one 3-ton ducted replacement and lists the lines a quote should show. System-by-system prices are on [[guide:hvac-replacement-cost-by-system]]. [[homeguide-heat-pump]] [[homeguide-hvac]] [[angi-hvac]]",
    },
    { type: "h2", text: "What this sample job includes" },
    {
      type: "ul",
      items: [
        "A 3-ton (36,000 BTU) ducted air-source heat pump: outdoor unit and a matched air handler.",
        "A line set, a pad for the outdoor unit, a disconnect and whip, a thermostat, and refrigerant as part of the install.",
        "Existing ductwork reused. New or replacement ducts are priced separately below.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the HVAC replacement cost guide, which is the planning page for this job. BuildItCost's workspace estimator does not price HVAC equipment. City pages with published estimates are listed from [[guide:hvac-replacement-cost-by-system]]. What a bid should itemize is on [[guide:what-to-look-for-in-an-hvac-quote]].",
    },
    { type: "h2", text: "Published ranges for this size" },
    {
      type: "table",
      caption: "Published heat pump ranges that apply to a 3-ton replacement",
      headers: ["Source", "What the range covers", "Published cost"],
      rows: [
        ["HomeGuide heat pump, Oct 30, 2025", "2,000 sq ft home, 3 tons, installed", "$10,000–$20,000+"],
        ["HomeGuide heat pump, Oct 30, 2025", "1,500 sq ft home, 2.5 tons, installed", "$8,000–$10,500+"],
        ["HomeGuide heat pump, Oct 30, 2025", "Air-source heat pump, including air handler", "$10,000–$25,000+"],
        ["HomeGuide HVAC, Aug 27, 2025", "Heat pump", "$3,800–$8,200"],
        ["Angi HVAC, Oct 30, 2026", "Heat pump; ducted air-source", "$4,200–$7,600; $4,500–$8,000"],
        ["HomeGuide heat pump, efficiency table", "14–15 SEER2 / 7.5 HSPF2, installed", "$6,000–$12,000+"],
        ["HomeGuide heat pump, efficiency table", "16–17 SEER2 / 8–9 HSPF2, installed", "$8,000–$15,000+"],
      ],
    },
    {
      type: "p",
      text: "The gap between HomeGuide's two pages is large. The heat pump page says its $10,000–$25,000+ range includes air handler installation. The HVAC page does not say that. When a 3-ton quote falls between those bands, ask whether the air handler, line set, electrical work, and ductwork are in the price. [[homeguide-heat-pump]] [[homeguide-hvac]]",
    },
    { type: "h2", text: "Labor versus materials" },
    {
      type: "p",
      text: "HomeGuide's HVAC guide prices installation labor at $1,000–$3,000 on a change-out, and the unit at $4,000–$8,000. Its heat pump page prices heat pump labor at $80–$200+ per hour, with a standard install taking 3 to 8 hours and a complex system 2+ days. Those hourly figures are contractor charges, not wages. The Bureau of Labor Statistics' May 2025 national median wage for heating, air conditioning, and refrigeration mechanics and installers is $29.33 an hour. That is a wage, not a billing rate. [[homeguide-hvac]] [[homeguide-heat-pump]] [[bls-oews-hvac-mechanics]]",
    },
    { type: "h2", text: "Line items with a published price" },
    {
      type: "table",
      caption: "Heat pump replacement lines with published prices",
      headers: ["Line", "Published cost", "Source"],
      rows: [
        ["Air handler replacement, if the old unit is not compatible", "$1,500–$3,400+", "HomeGuide heat pump"],
        ["Electrical panel upgrade", "$1,800–$2,500", "HomeGuide heat pump"],
        ["Line set, longer runs", "$15–$25 per foot", "HomeGuide heat pump"],
        ["Concrete pad", "$300–$500", "HomeGuide heat pump"],
        ["Smart thermostat, installed", "$200–$500", "HomeGuide heat pump"],
        ["Removal and disposal of old equipment", "$200–$500", "HomeGuide heat pump"],
        ["Permit", "$50–$300+", "HomeGuide heat pump"],
        ["New ductwork", "$40–$65 per lin ft", "HomeGuide heat pump"],
        ["Ductwork replacement / new ducts", "$1,400–$5,600 / $2,400–$6,600", "HomeGuide HVAC"],
      ],
    },
    { type: "h2", text: "Top price drivers" },
    {
      type: "ul",
      items: [
        "SEER2 tier. HomeGuide's efficiency table runs from $6,000–$12,000+ installed at 14–15 SEER2 to $15,000–$25,000+ at 20+ SEER2. A split-system heat pump needs at least 14.3 SEER2 and 7.5 HSPF2. [[homeguide-heat-pump]] [[doe-cac-2023-faq]]",
        "Air handler swap versus reuse. HomeGuide prices air handler replacement at $1,500–$3,400+ if the existing unit is not compatible. [[homeguide-heat-pump]]",
        "Line set and electrical upgrades. HomeGuide prices longer line sets at $15–$25 per foot and a panel upgrade at $1,800–$2,500. [[homeguide-heat-pump]]",
      ],
    },
    { type: "h2", text: "Common extras contractors leave off quotes" },
    {
      type: "ul",
      items: [
        "The permit. HomeGuide lists heat pump permits at $50–$300+. [[homeguide-heat-pump]]",
        "A Manual J load calculation. DOE says to size from that calculation, because the old square-foot rule ignores climate and the house. [[doe-consumer-heating-cooling]]",
        "Haul-away of the old equipment. HomeGuide prices removal and disposal at $200–$500. [[homeguide-heat-pump]]",
        "Ductwork repair. HomeGuide's HVAC guide says most ducts need work when a system more than 15 years old is replaced. [[homeguide-hvac]]",
      ],
    },
    { type: "h2", text: "Put these in writing" },
    {
      type: "ul",
      items: [
        "The make, model, tonnage, SEER2, and HSPF2 of the outdoor unit and the air handler.",
        "Whether the air handler is replaced or reused, and whether the line set is new. [[homeguide-heat-pump]]",
        "Whether a load calculation was done. [[doe-consumer-heating-cooling]]",
        "Who pulls the permit, and whether haul-away and duct repairs are included. [[homeguide-heat-pump]]",
        "What a bid should itemize is on [[guide:what-to-look-for-in-an-hvac-quote]]. Paying over time is the [[tool:financing-calculator|home improvement loan calculator]].",
      ],
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. HomeGuide and Angi pages were read on December 28, 2026 or as dated in the source list. BuildItCost does not calculate an HVAC materials total on this page. Any planning figure elsewhere on the site is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const tub = sampleJob({
  slug: "tub-to-shower-conversion-cost",
  title: "Tub to shower conversion cost",
  description:
    "Sample job: a 60x32 alcove tub converted to a walk-in shower, with published ranges, a materials list, labor split, and extras quotes leave out.",
  dek: "One conversion, priced from published ranges and a hall-bath materials list: a standard 60×32 alcove tub replaced with a walk-in shower. The published conversion ranges, a 5×8 bathroom materials list with a walk-in shower, the labor split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["bathroom"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["bathroom-remodel-cost-breakdown", "what-to-look-for-in-a-bathroom-remodel-quote", "how-to-read-a-quote"],
  sources: ["homeguide-tub-shower", "homeguide-bathroom", "angi-bathroom", "bls-oews-plumbers", "bls-oews-tile-setters"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's July 30, 2025 tub-to-shower guide prices a conversion at $2,000–$12,000 on average, with a $7,000 national average. Replacing a tub with a prefab shower stall is $1,000–$8,000. Converting a tub to a tiled walk-in shower is $3,500–$15,000. This page takes one alcove conversion and shows the published lines, then a hall-bath materials list for a walk-in shower. A broader bathroom remodel is on [[guide:bathroom-remodel-cost-breakdown]]. [[homeguide-tub-shower]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "Removal of a standard alcove tub and the surrounding wall finish.",
        "A shower pan or tiled mud bed, waterproofing, and wall tile or an acrylic surround.",
        "A valve and trim, a glass door or curtain, and a drain change from the tub drain to a shower drain.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 5×8 ft bathroom and the walk-in shower fixture set already filled in, and the estimator has a ZIP field to adjust it for your area. That list is a full hall-bath materials list, not only the conversion. The materials list for your own size is on [[hub:bathroom-remodel-cost|the bathroom remodel cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's bathroom estimate for a 5×8 ft hall bath with a walk-in shower lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total for the whole hall bath, not only the tub-to-shower swap. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost bathroom estimate, 5×8 ft hall bath with a walk-in shower, materials and labor, national",
  tiers: [
    [1864.6, 3400, 5600],
    [4743.53, 6400, 10400],
    [10884.26, 11200, 18400],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $4,743.53 and labor is $6,400–$10,400, so labor is 57%–69% of the combined total. HomeGuide's conversion guide does not split labor and materials. Angi says labor is 40 to 65 percent of a bathroom remodel budget. The mid-range combined total, $11,143.53–$15,143.53, is a full hall-bath remodel with a walk-in shower, so it sits at or above HomeGuide's $3,500–$15,000 tiled conversion range. Use the published conversion ranges as the check on a conversion quote. [[homeguide-tub-shower]] [[angi-bathroom]]",
    },
    {
      type: "p",
      text: "HomeGuide prices plumbers at $45–$150 per hour for conversion plumbing. The Bureau of Labor Statistics' national median wage is $30.67 an hour for plumbers (May 2025). Those are wages, not contractor billing rates. [[homeguide-tub-shower]] [[bls-oews-plumbers]] [[bls-oews-tile-setters]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's bathroom materials recipe for a 5×8 ft hall bath with a walk-in shower, priced from the " + FILE + ". It includes the vanity, toilet, and dry-wall finishes of a hall bath, which a conversion-only quote may leave out.",
  materialsCaption: "Materials for a 5×8 ft hall bath with a walk-in shower. " + FILE + ".",
  materials: [
    ["Floor tile: 3 boxes, 45 sq ft", "$146.25", "$360", "$720"],
    ["Wall tile: 9 boxes, 90 sq ft", "$382.50", "$1,080", "$2,340"],
    ["Cement board: 6 sheets", "$121.50", "$130.50", "$139.50"],
    ["Waterproofing membrane: 95.7 sq ft", "$143.55", "$181.83", "$267.96"],
    ["Thinset: 4 bags", "$64", "$88", "$136"],
    ["Grout: 2 bags", "$36", "$56", "$124"],
    ["Shower valve and trim", "$130", "$310", "$820"],
    ["Glass door or curtain", "$45", "$520", "$1,400"],
    ["Vanity, top, faucet, toilet, fan, mirror, paint, and trim", "$795.80", "$2,017.20", "$4,936.80"],
    ["Materials total", "$1,864.60", "$4,743.53", "$10,884.26"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "HomeGuide's conversion table prices a prefabricated shower stall at $500–$1,500, custom shower tiling at $800–$3,000, a shower pan at $500–$3,500, a glass door at $400–$1,900, fixtures at $40–$500, and a valve at $225–$575. Count shower tile in the [[tool:tile-flooring-calculator|tile calculator]]. [[homeguide-tub-shower]]",
    },
  ],
  drivers: [
    "Tile versus a prefab surround. HomeGuide prices a prefab stall conversion at $1,000–$8,000 and a tiled walk-in at $3,500–$15,000. [[homeguide-tub-shower]]",
    "A drain move. HomeGuide says a conversion requires replacing the 1½ inch tub drain with a 2 inch shower drain, and prices plumbing at $500–$1,100. Moving the drain is extra plumbing work. [[homeguide-tub-shower]]",
    "Glass type. HomeGuide prices shower doors at $400–$1,900, depending on framed or frameless. The materials list goes from a $45 curtain at budget to a $1,400 frameless enclosure at premium. [[homeguide-tub-shower]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a tub-to-shower quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Remove bathtub and debris", "$70–$800"],
    ["Cleanup and repairs", "$100–$1,000"],
    ["Remove the tub and repair walls and subfloor", "$170–$1,800"],
    ["Plumbing", "$500–$1,100"],
    ["Permits", "$30–$400"],
    ["Shower valve replacement", "$225–$575"],
    ["Glass shower door", "$400–$1,900"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide's questions for shower installers include \"Does the estimate include demo, removing the old tub, and hauling away the debris?\" and \"Does the price include replacing the 1½ inch tub drain with a 2 inch shower drain?\" Ask each bidder to say in writing whether subfloor repair, a curb or low threshold, the permit, and disposal are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-tub-shower]]",
    },
  ],
  writing: [
    "Prefab stall or tiled shower, and the shower size. [[homeguide-tub-shower]]",
    "Whether the drain stays or moves, and whether the drain line is upsized. [[homeguide-tub-shower]]",
    "The door or curtain, the valve, and who supplies the fixtures. [[homeguide-tub-shower]]",
    "Whether demo, subfloor repair, waterproofing, and the permit are included. [[homeguide-tub-shower]]",
    "The price for your own bathroom is on [[hub:bathroom-remodel-cost|the bathroom remodel cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a tub to shower conversion cost?",
      answer:
        "HomeGuide's July 30, 2025 guide prices a tub-to-shower conversion at $2,000–$12,000 on average, a prefab stall at $1,000–$8,000, and a tiled walk-in shower at $3,500–$15,000. The national average on that page is $7,000. [[homeguide-tub-shower]]",
    },
    {
      question: "Is a prefab shower cheaper than a tiled walk-in?",
      answer:
        "On HomeGuide's conversion table, yes: $1,000–$8,000 for a prefab stall against $3,500–$15,000 for a custom tile shower. Tile is more customizable and takes longer. [[homeguide-tub-shower]]",
    },
    {
      question: "Does a tub to shower conversion need a permit?",
      answer:
        "Often, when plumbing changes. HomeGuide lists conversion permits at $30–$400. Rules differ by city. See [[guide:permit-basics]]. [[homeguide-tub-shower]]",
    },
  ],
})

const shed = sampleJob({
  slug: "12x16-shed-cost",
  title: "12x16 shed cost",
  description:
    "Sample job: a 12x16 shed, 192 sq ft, stick-built versus an installed kit, with the materials list, labor split, and extras quotes leave out.",
  dek: "One storage shed, priced line by line: a 12×16 ft shed, 192 sq ft, stick-built on a wood floor, with T1-11 siding, a simple gable roof, and one door. The materials list, the labor-versus-materials split, the published kit and custom ranges, and the extras that quotes often leave out.",
  projectTypes: ["shed"],
  toolSlugs: ["lumber-calculator", "roofing-calculator", "concrete-slab"],
  related: ["shed-cost-by-build-type", "shed-foundation-cost", "concrete-slab-and-gazebo-pad", "permit-basics"],
  sources: ["homeguide-shed", "angi-shed", "irc-r105-island", "bls-oews-carpenters"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's August 22, 2025 shed guide prices a 12×16 shed, 192 sq ft, at $1,900–$5,800 prefab installed and $4,800–$28,800 custom-built. Prefab is $10–$30 per sq ft and custom is $25–$150. This page takes one 12×16 stick-built shed and shows where the money goes. Kit versus custom versus prefab is on [[guide:shed-cost-by-build-type]]. [[homeguide-shed]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "A wood floor on skids and joists, with plywood sheathing. A concrete pad is a separate estimate.",
        "2×4 walls, T1-11 siding, roof sheathing, and shingles on a simple gable.",
        "One prehung door. Windows, electrical, and a ramp are not in the materials list.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with a 12×16 ft shed already filled in, and the estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:shed-cost|the shed cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's shed estimate for a 12×16 ft shed lists materials from the " + FILE + ", before sales tax and delivery, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost shed estimate, 12×16 ft (192 sq ft), materials and labor, national",
  tiers: [
    [2337.83, 2304, 4224],
    [3280.67, 3840, 6912],
    [5177.33, 6144, 10560],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $3,280.67 and labor is $3,840–$6,912, so labor is 54%–68% of the combined total. HomeGuide prices custom-shed labor at $800–$6,000 for a 10×10, and a general contractor at $50–$150 per hour. The mid-range combined total, $7,120.67–$10,192.67, sits inside HomeGuide's $4,800–$28,800 custom range for a 12×16 and above its $1,900–$5,800 prefab range. An installed kit is a different job. [[homeguide-shed]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-carpenters]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's shed materials recipe for a 12×16 ft shed, priced from the " + FILE + ". Waste is included, and sheets and bundles are rounded up. The concrete pad is not in this list.",
  materialsCaption: "Materials for a 12×16 ft shed on a wood floor. " + FILE + ".",
  materials: [
    ["Skids: 36 lin ft of 2×8", "$52.20", "$68.40", "$115.20"],
    ["Floor joists: 160 lin ft of 2×8", "$232", "$304", "$512"],
    ["Floor sheathing: 7 sheets", "$294", "$406", "$518"],
    ["Studs: 400 lin ft of 2×4", "$288", "$380", "$540"],
    ["Plates: 168 lin ft of 2×4", "$120.96", "$159.60", "$226.80"],
    ["T1-11 siding: 16 sheets", "$608", "$768", "$1,152"],
    ["Roof sheathing: 8 sheets", "$144", "$192", "$336"],
    ["Shingles: 8 bundles", "$306.67", "$466.67", "$773.33"],
    ["Prehung door", "$280", "$520", "$980"],
    ["Screws: 1 box", "$12", "$16", "$24"],
    ["Materials total", "$2,337.83", "$3,280.67", "$5,177.33"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Siding is the largest mid-range line at $768. HomeGuide prices custom framing at $11–$30 per sq ft, a shed roof at $300–$600 per square, a shed door at $300–$1,000, and double doors at $1,500–$3,800. Count lumber in the [[tool:lumber-calculator|lumber calculator]] and roof area in the [[tool:roofing-calculator|roofing calculator]]. A slab under the shed is on [[guide:shed-foundation-cost]] and in the [[tool:concrete-slab|concrete slab calculator]]. [[homeguide-shed]]",
    },
  ],
  drivers: [
    "Foundation type. HomeGuide prices a shed slab at $5–$10 per sq ft. This sample uses a wood floor on skids. A gravel pad or slab is a separate cost. [[homeguide-shed]] [[guide:shed-foundation-cost]]",
    "Siding and roofing finish. HomeGuide prices wood siding at $5–$15 per sq ft installed, metal at $6–$16, and vinyl at $3–$7. The materials list uses T1-11 and shingles. [[homeguide-shed]]",
    "Electrical. HomeGuide prices running electricity to a shed at $10–$25 per lin ft installed. This sample has no electrical. [[homeguide-shed]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a shed quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Leveling or regrading a small area", "$500–$1,000"],
    ["Concrete slab for a shed", "$5–$10 per sq ft"],
    ["Building permit, when required", "$50–$145"],
    ["Local delivery", "$100–$500, or free from some manufacturers"],
    ["Windows, each vinyl window", "$400–$650"],
    ["Double doors", "$1,500–$3,800"],
    ["Electricity to the shed", "$10–$25 per lin ft installed"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says small sheds under 200 sq ft usually do not require building permits, and that size, floodplain, setback, or use rules can still apply. A 12×16 shed is 192 sq ft, just under that 200 sq ft line. The 2021 IRC R105.2 exemption for one-story detached accessory structures is 200 sq ft; your city may change that. Ask each bidder to say in writing whether site leveling, the permit, delivery, and a ramp are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-shed]] [[irc-r105-island]]",
    },
  ],
  writing: [
    "Kit, installed prefab, or stick-built, and the floor size. [[homeguide-shed]]",
    "The foundation: skids, gravel, or a slab. [[guide:shed-foundation-cost]]",
    "Siding, roofing, door, and whether windows or electrical are included. [[homeguide-shed]]",
    "Whether site leveling, delivery, a ramp, and the permit are included. [[homeguide-shed]]",
    "The price for your own shed size is on [[hub:shed-cost|the shed cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 12x16 shed cost?",
      answer:
        "HomeGuide's August 22, 2025 shed guide prices a 12×16 shed at $1,900–$5,800 prefab installed and $4,800–$28,800 custom-built. BuildItCost's own estimate for this stick-built sample, materials plus its labor planning range, is $4,641.83–$6,561.83 at budget, $7,120.67–$10,192.67 at mid-range, and $11,321.33–$15,737.33 at premium, with a wood floor and no slab. [[homeguide-shed]]",
    },
    {
      question: "Is a 12x16 shed kit cheaper than building one?",
      answer:
        "Usually. HomeGuide prices a 12×16 prefab shed at $1,900–$5,800 installed and a custom one at $4,800–$28,800. Angi puts prefab kits at $1,500–$4,000 and custom sheds at $60–$150 per sq ft. [[homeguide-shed]] [[angi-shed]]",
    },
    {
      question: "Do I need a permit for a 12x16 shed?",
      answer:
        "A 12×16 shed is 192 sq ft. HomeGuide says small sheds under 200 sq ft usually do not require building permits, and to check local size, setback, and use rules. Where a permit is required, HomeGuide lists $50–$145. [[homeguide-shed]]",
    },
  ],
})

const basementBath = sampleJob({
  slug: "cost-to-add-a-bathroom-in-basement",
  title: "Cost to add a bathroom in a basement",
  description:
    "Sample job: adding a basement bathroom, with published ranges, a finish materials list, the labor split, and extras contractor quotes leave out.",
  dek: "One basement bathroom, priced from published ranges: a roughly 5×8 three-piece bath with a toilet, vanity, and shower. HomeGuide's add-a-bathroom ranges, a basement-finish materials list for the smallest size the estimator allows, the labor split, and the extras that quotes often leave out.",
  projectTypes: ["basement", "bathroom"],
  toolSlugs: ["drywall-calculator", "tile-flooring-calculator"],
  related: [
    "basement-finishing-permit-and-code-guide",
    "basement-egress-window-cost",
    "bathroom-remodel-cost-breakdown",
    "1000-sq-ft-basement-finishing-cost",
  ],
  sources: ["homeguide-basement-remodel", "homeguide-bathroom", "bls-oews-plumbers", "bls-oews-electricians"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's February 6, 2026 basement remodeling guide prices adding a bathroom at $2,500–$12,500 in its room table, and at $5,000–$25,000 when using an existing basement space. New plumbing is $450–$1,800 per fixture, or $4–$6 per sq ft to rough-in piping. This page takes one basement bathroom add and shows the published lines. A basement finish with no bathroom is on [[guide:1000-sq-ft-basement-finishing-cost]]. [[homeguide-basement-remodel]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "A three-piece bathroom of about 5×8: toilet, vanity, and a shower.",
        "Drain and vent rough-in. Below-slab drains need concrete break-out; an up-flush ejector is the other published path when the drain cannot fall to the stack.",
        "Framing, moisture-resistant drywall, an exhaust fan, and the fixtures. The estimator's basement recipe prices a finish, not the plumbing fixtures.",
      ],
    },
    {
      type: "p",
      text: "The \"Load into estimator & adjust for my ZIP\" button at the top of this page opens the project estimator with an 8×8 ft basement already filled in, the smallest basement the estimator allows, and the estimator has a ZIP field to adjust it for your area. That list is a basement finish, not the toilet, vanity, and shower. Fixture materials for a hall bath are on [[hub:bathroom-remodel-cost|the bathroom remodel cost estimator]]. Permit and code points are on [[guide:basement-finishing-permit-and-code-guide]].",
    },
  ],
  splitIntro:
    "BuildItCost's basement estimate for an 8×8 ft basement lists finish materials from the " + FILE + ", before sales tax, and a separate labor planning range. It does not include plumbing fixtures, a drain cut, or an ejector pump. Adding materials and labor gives a planning total for finishing that small room. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost basement finish estimate, 8×8 ft, materials and labor, national. Plumbing fixtures are not included.",
  tiers: [
    [1152.73, 1408, 2304],
    [2336.7, 2304, 3712],
    [4115.07, 3328, 5248],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, finish materials are $2,336.70 and labor is $2,304–$3,712. That finish total, $4,640.70–$6,048.70, is only the room shell. HomeGuide's $5,000–$25,000 for adding a bathroom in an existing basement space is the published check on the whole bathroom, including plumbing. Add the plumbing lines from the omissions table before you compare a bathroom quote with this finish list. [[homeguide-basement-remodel]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $30.67 an hour for plumbers and $30.38 for electricians (May 2025). Those are wages, not contractor billing rates. [[bls-oews-plumbers]] [[bls-oews-electricians]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's basement materials recipe for an 8×8 ft basement, priced from the " + FILE + ". It is the finish around a small bathroom, not the fixtures.",
  materialsCaption: "Finish materials for an 8×8 ft basement room. " + FILE + ". Fixtures and drains are not in this list.",
  materials: [
    ["Studs and plates", "$235.93", "$311.30", "$442.37"],
    ["Insulation: 3 bags", "$84", "$208", "$468"],
    ["Drywall: 10 sheets, with screws, compound, tape, and bead", "$199", "$247", "$336"],
    ["Flooring and underlayment", "$207.80", "$813", "$1,416"],
    ["Paint and primer", "$98", "$190", "$288"],
    ["Electrical devices, cable, boxes, and one light", "$134.80", "$194.60", "$385.50"],
    ["Door and baseboard", "$175.20", "$340.80", "$731.20"],
    ["Primer for drywall: 1 gallon", "$18", "$32", "$48"],
    ["Materials total", "$1,152.73", "$2,336.70", "$4,115.07"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "HomeGuide prices basement plumbing at $450–$1,800 per fixture. A three-fixture bath at that rate is $1,350–$5,400, arithmetic on the published per-fixture range. Count drywall in the [[tool:drywall-calculator|drywall calculator]] and floor tile in the [[tool:tile-flooring-calculator|tile calculator]]. [[homeguide-basement-remodel]]",
    },
  ],
  drivers: [
    "Below-slab drain versus an up-flush ejector. HomeGuide prices new plumbing at $450–$1,800 per fixture and rough-in piping at $4–$6 per sq ft. Breaking the slab is extra work the finish list does not count. [[homeguide-basement-remodel]]",
    "Distance to the main stack. Longer drain and vent runs add pipe and labor. HomeGuide's per-fixture range is the published check; it does not print a per-foot basement drain price. [[homeguide-basement-remodel]]",
    "Finish tier. HomeGuide prices remodeling an existing bathroom at $100–$500 per sq ft. Fixture grade moves a bathroom more than the framing does. [[homeguide-basement-remodel]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a basement bathroom quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Add bathroom, room table", "$2,500–$12,500"],
    ["Add bathroom in an existing space", "$5,000–$25,000"],
    ["Plumbing", "$450–$1,800 per fixture"],
    ["Rough-in piping", "$4–$6 per sq ft"],
    ["Permits, structural projects", "$500–$2,000"],
    ["Electrical wiring, 500 to 1,000 sq ft", "$2,000–$9,000"],
    ["Egress window, if the basement is living space", "$6,000–$8,000 installed"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says you need a permit to remodel a basement. Ask each bidder to say in writing whether concrete patch after a drain cut, the permit and inspections, and a GFCI circuit are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-basement-remodel]]",
    },
  ],
  writing: [
    "The bathroom size, and whether it is a new bath or a remodel of an existing one. [[homeguide-basement-remodel]]",
    "Below-slab drain or an up-flush system, and the distance to the stack.",
    "Which fixtures are included, and the allowance for each. [[homeguide-basement-remodel]]",
    "Who pulls the permit, and whether concrete patch and electrical are included. [[homeguide-basement-remodel]]",
    "Permit and code points are on [[guide:basement-finishing-permit-and-code-guide]].",
  ],
  faq: [
    {
      question: "How much does it cost to add a bathroom in a basement?",
      answer:
        "HomeGuide's February 6, 2026 basement guide prices adding a bathroom at $2,500–$12,500 in its room table, and at $5,000–$25,000 when using an existing space. New plumbing is $450–$1,800 per fixture. [[homeguide-basement-remodel]]",
    },
    {
      question: "How much does it cost to add a toilet in a basement?",
      answer:
        "HomeGuide prices new basement plumbing at $450–$1,800 per fixture. A toilet is one fixture. The drain path, not the fixture alone, is what usually moves a basement toilet quote. [[homeguide-basement-remodel]]",
    },
    {
      question: "Do I need a permit to add a basement bathroom?",
      answer:
        "HomeGuide says yes, you need a permit to remodel a basement, and lists building permits at $500–$2,000 when structural changes are involved. See [[guide:basement-finishing-permit-and-code-guide]]. [[homeguide-basement-remodel]]",
    },
  ],
})

const fenceQuote: GuideDef = {
  slug: "what-to-look-for-in-a-fence-quote",
  title: "What to look for in a fence quote",
  description:
    "What a fence quote should itemize: posts, rails, pickets, gates, concrete, removal, and permits, with published per-foot ranges and red flags.",
  dek: "A fence quote is only comparable when it names the same length, height, wood, and extras. This page lists the lines a fence bid should show, the published price bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["fence"],
  toolSlugs: ["fence-calculator", "concrete-post-holes"],
  related: ["wood-fence-cost-per-foot", "plan-a-wood-fence", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-fence", "bls-oews-fence-erectors", "bls-oews-laborers"],
  faq: [
    {
      question: "What should be included in a fence estimate?",
      answer:
        "The length and height, the wood species and style, post spacing and how posts are set, rails and pickets, gates as their own lines, old-fence removal, and the permit. HomeGuide's questions for fence installers include \"Do you take care of the necessary permits and inspections?\" and \"Are all materials, labor, delivery, and cleanup fees part of this estimate?\" [[homeguide-fence]]",
    },
    {
      question: "How much does a wood fence cost per foot?",
      answer:
        "HomeGuide's December 22, 2025 wood fence guide prices a wood fence at $20–$50 per linear foot installed, a 6 ft privacy fence at $25–$50, and a 100 ft fence at $2,000–$5,000. [[homeguide-fence]]",
    },
    {
      question: "How do I compare two fence quotes?",
      answer:
        "Put the lines side by side and check that both count the same length, height, wood, and gates. Then enter each total on the [[tool:quote-checker|quote checker]]. The general method is on [[guide:how-to-read-a-quote]].",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices a wood fence at $20–$50 per linear foot installed, materials at $10–$30, and labor at $5–$20. A quote that gives one lump sum hides which of those, and which extras, are included. Cost per foot is on [[guide:wood-fence-cost-per-foot]]. [[homeguide-fence]]",
    },
    { type: "h2", text: "Lines a fence quote should show" },
    {
      type: "table",
      caption: "Fence quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Length and height", "Linear feet, and the height", "100 ft: $2,000–$5,000"],
        ["Style and wood", "Privacy, picket, or split rail, and the species", "Privacy $25–$50 per lin ft; picket $20–$40"],
        ["Posts", "Spacing, depth, and whether posts are set in concrete", "Cement anchoring 2 ft deep costs more than tamped dirt"],
        ["Gates", "Each gate priced on its own, with hardware", "Custom or automated gates increase the total"],
        ["Old fence removal", "Included, or its own line", "$10–$20 per lin ft, including disposal"],
        ["Survey", "Who marks the property line", "$200–$1,200"],
        ["Stain or paint", "Included, or later", "$2–$14 per lin ft"],
        ["Permit", "Who pulls it, and the fee", "Ask; fees are local"],
      ],
    },
    {
      type: "p",
      text: "Count posts, rails, and pickets in the [[tool:fence-calculator|fence calculator]], and post-hole concrete in the [[tool:concrete-post-holes|concrete post hole calculator]]. Planning steps are on [[guide:plan-a-wood-fence]].",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No post depth or spacing named.",
        "Gates priced as a lump sum with the fence, so two bids cannot be matched.",
        "No mention of who is responsible for the property line or a survey. HomeGuide prices a land survey at $200–$1,200. [[homeguide-fence]]",
        "Old fence removal not mentioned when a fence is already there. [[homeguide-fence]]",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask the installer" },
    {
      type: "ul",
      items: [
        "How many years have you been installing wooden fences? [[homeguide-fence]]",
        "Do you take care of the necessary permits and inspections? [[homeguide-fence]]",
        "Are all materials, labor, delivery, and cleanup fees part of this estimate? [[homeguide-fence]]",
        "Do you call the utility department to mark underground lines? [[homeguide-fence]]",
        "Do you offer a workmanship warranty? [[homeguide-fence]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide prices wood fence labor at $5–$20 per linear foot, and privacy-fence labor at $15–$20. Local labor follows wages. The Bureau of Labor Statistics publishes wages for fence erectors and construction laborers. Those are wages, not contractor billing rates. Price your own run on [[hub:fence-cost|the fence cost estimator]]. [[homeguide-fence]] [[bls-oews-fence-erectors]] [[bls-oews-laborers]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the fence bid, with fence preselected, on the [[tool:quote-checker|quote checker]]: it compares the bid with a materials subtotal and a separate labor range. Then check the piece count in the [[tool:fence-calculator|fence calculator]] and the per-foot ranges on [[guide:wood-fence-cost-per-foot]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote. This page does not invent contractor names or sample bids.",
    },
  ],
}

const deckQuote: GuideDef = {
  slug: "what-to-look-for-in-a-deck-quote",
  title: "What to look for in a deck quote",
  description:
    "What a deck quote should itemize: footings, joist size and spacing, decking, railing, stairs, ledger flashing, and permits, with published ranges.",
  dek: "Two deck quotes can name the same size and still describe different frames. This page lists the lines a deck bid should show, the published price bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["deck"],
  toolSlugs: ["deck-board-calculator", "stair-calculator"],
  related: ["deck-boards-joists-and-cost", "wood-vs-composite-deck", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-deck", "bls-oews-carpenters"],
  faq: [
    {
      question: "What should be included in a deck estimate?",
      answer:
        "The size, the decking material, joist size and spacing, footings, railing, stairs, ledger flashing if the deck is attached, the permit, and cleanup. HomeGuide's questions include \"Who is responsible for obtaining the necessary permits?\" and \"Are the fees for all labor, materials, deliveries, and cleanup included in the price?\" [[homeguide-deck]]",
    },
    {
      question: "How much does it cost to build a deck?",
      answer:
        "HomeGuide's February 10, 2026 deck guide prices a new deck at $25–$50 per sq ft installed, a 12×12 at $3,600–$7,200, and a 20×20 at $10,000–$20,000, for pressure-treated pine attached to a one-story home. [[homeguide-deck]]",
    },
    {
      question: "How do I compare two deck quotes?",
      answer:
        "Check that both name the same size, material, joist spacing, railing, and stairs. Then enter each total on the [[tool:quote-checker|quote checker]]. The general method is on [[guide:how-to-read-a-quote]].",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices a new deck at $25–$50 per sq ft installed, materials at $14–$28, and labor at $11–$22 for basic pressure-treated pine on a one-story home. A quote that gives one lump sum hides the frame. Board and joist counts are on [[guide:deck-boards-joists-and-cost]]. [[homeguide-deck]]",
    },
    { type: "h2", text: "Lines a deck quote should show" },
    {
      type: "table",
      caption: "Deck quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Size and height", "Square feet, and ground-level, elevated, or second story", "Ground-level $25–$30 per sq ft; elevated $30–$50"],
        ["Decking material", "Pine, cedar, composite, or another species, and the grade", "Pine $25–$50; composite $40–$80 per sq ft installed"],
        ["Framing", "Joist size and spacing, beams, and posts", "Included in the installed range; ask for the sizes"],
        ["Footings", "Depth, and whether they go below the frost line", "HomeGuide says frost depth sets footer depth"],
        ["Ledger and flashing", "How an attached deck is flashed", "Ask; not given a separate price"],
        ["Railing", "Material and linear feet", "$20–$60 per lin ft for wood or vinyl"],
        ["Stairs", "Number of stairs, or none", "$1,400–$2,600 installed"],
        ["Permit", "Who pulls it, and the fee", "$50–$150"],
      ],
    },
    {
      type: "p",
      text: "Count boards and joists in the [[tool:deck-board-calculator|deck board calculator]]. Stair layout is the [[tool:stair-calculator|stair calculator]]. Wood versus composite is on [[guide:wood-vs-composite-deck]].",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No joist size or spacing named.",
        "An attached deck with no ledger or flashing detail.",
        "A vague material grade, such as \"wood\" with no species.",
        "Railing or stairs left out of a deck that needs them. HomeGuide says elevated decks typically require railings. [[homeguide-deck]]",
        "No permit line. HomeGuide lists deck permits at $50–$150. [[homeguide-deck]]",
      ],
    },
    { type: "h2", text: "Questions to ask the builder" },
    {
      type: "ul",
      items: [
        "What type of materials do you recommend and why? [[homeguide-deck]]",
        "Who is responsible for obtaining the necessary permits? [[homeguide-deck]]",
        "Are the fees for all labor, materials, deliveries, and cleanup included in the price? [[homeguide-deck]]",
        "How do you handle unforeseen expenses? [[homeguide-deck]]",
        "Do you offer a warranty on your workmanship? [[homeguide-deck]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide prices new-deck labor at $11–$22 per sq ft for basic pressure-treated pine. The Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters (May 2025). That is a wage, not a contractor billing rate. Price your own deck on [[hub:deck-building-cost|the deck building cost estimator]]. [[homeguide-deck]] [[bls-oews-carpenters]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the deck bid on the [[tool:quote-checker|quote checker]]. Then compare the lines with [[guide:deck-boards-joists-and-cost]] and [[guide:wood-vs-composite-deck]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const sidingQuote: GuideDef = {
  slug: "what-to-look-for-in-a-siding-quote",
  title: "What to look for in a siding quote",
  description:
    "What a siding quote should itemize: squares, house wrap, trim, tear-off, and rot repair, with published per-square-foot ranges and red flags.",
  dek: "A siding quote is only comparable when it names the same wall area, material, and extras. This page lists the lines a siding bid should show, the published price bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["siding"],
  toolSlugs: ["siding-calculator"],
  related: ["vinyl-vs-fiber-cement-siding-cost", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-siding", "homeguide-vinyl-siding", "homeguide-fiber-cement-siding"],
  faq: [
    {
      question: "What should be included in a siding estimate?",
      answer:
        "The wall area in squares or square feet, the material, house wrap, trim, soffit and fascia if included, tear-off and disposal, and a unit price for rot repair. HomeGuide's questions include \"Does the estimate include old siding removal and disposal?\" [[homeguide-siding]]",
    },
    {
      question: "How much does siding cost per square foot?",
      answer:
        "HomeGuide's October 29, 2025 siding guide prices house siding at $4–$13 per sq ft installed, vinyl at $4–$12, and fiber cement at $6–$15. Old siding removal is $0.70–$2.00 per sq ft extra. [[homeguide-siding]]",
    },
    {
      question: "How do I compare two siding quotes?",
      answer:
        "Check that both count the same squares, the same tear-off, and the same rot allowance. Then enter each total on the [[tool:quote-checker|quote checker]]. Vinyl versus fiber cement is on [[guide:vinyl-vs-fiber-cement-siding-cost]].",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices house siding at $4–$13 per sq ft installed, or $10,000–$32,500 for a 2,500 sq ft house. Materials are $2–$7 per sq ft and labor $2–$6. A quote that gives one lump sum hides tear-off and rot repair. [[homeguide-siding]]",
    },
    { type: "h2", text: "Lines a siding quote should show" },
    {
      type: "table",
      caption: "Siding quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Wall area", "Squares or square feet, and whether openings are deducted", "Priced per sq ft of siding"],
        ["Material", "Vinyl, fiber cement, wood, or another product, and the grade", "Vinyl $4–$12; fiber cement $6–$15 per sq ft installed"],
        ["House wrap", "Included, or its own line", "Ask"],
        ["Tear-off and disposal", "Included, or extra", "$0.70–$2.00 per sq ft"],
        ["Trim, soffit, and fascia", "Which of these are in the price", "Ask"],
        ["Rot repair", "A unit price, or an allowance", "Siding repair $2–$14 per sq ft"],
        ["Permit", "Who pulls it, and the fee", "$30–$200"],
        ["Insulation", "Only if replacement is needed", "$1.00–$4.50 per sq ft"],
      ],
    },
    {
      type: "p",
      text: "Count squares in the [[tool:siding-calculator|siding calculator]]. Price your own house on [[hub:siding-cost|the siding cost estimator]]. Vinyl versus fiber cement is on [[guide:vinyl-vs-fiber-cement-siding-cost]].",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No squares or square-foot count.",
        "Tear-off not mentioned. HomeGuide says to confirm the estimate includes removing the old siding and hauling away the debris. [[homeguide-siding]]",
        "Rot repair with no unit price. HomeGuide prices siding repair at $2–$14 per sq ft. [[homeguide-siding]]",
        "Installing new siding over old siding without saying so. HomeGuide says most reputable contractors will not do that if the old siding is damaged. [[homeguide-siding]]",
        "No permit line. HomeGuide lists siding permits at $30–$200. [[homeguide-siding]]",
      ],
    },
    { type: "h2", text: "Questions to ask" },
    {
      type: "ul",
      items: [
        "Does the estimate include old siding removal and disposal? [[homeguide-siding]]",
        "What other costs might come up during the project? [[homeguide-siding]]",
        "Which siding material and style do you recommend for my home, and why? [[homeguide-siding]]",
        "What does the warranty cover, and for how long? [[homeguide-siding]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide says materials make up 50%–55% of a siding total and labor 45%–50%, and prices labor at $2–$6 per sq ft or $40–$80 per hour. Price your own house on [[hub:siding-cost|the siding cost estimator]]. [[homeguide-siding]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the siding bid on the [[tool:quote-checker|quote checker]]. Then check the squares in the [[tool:siding-calculator|siding calculator]] and compare materials on [[guide:vinyl-vs-fiber-cement-siding-cost]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const paintingQuote: GuideDef = {
  slug: "what-to-look-for-in-a-painting-quote",
  title: "What to look for in a painting quote",
  description:
    "What a painting quote should itemize: rooms, coats, prep, paint brand and sheen, trim and ceilings, with published ranges, red flags, and questions.",
  dek: "A painting quote is only comparable when it names the same rooms, coats, and prep. This page lists the lines a painting bid should show, the published price bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["painting"],
  toolSlugs: ["paint-calculator"],
  related: ["interior-painting-cost-by-room", "interior-paint-planning", "1500-sq-ft-interior-painting-cost", "how-to-read-a-quote"],
  sources: ["homeguide-paint", "angi-paint-room", "bls-oews-painters", "epa-rrp-lead-safe"],
  faq: [
    {
      question: "What should a painting quote include?",
      answer:
        "The rooms or square feet, which surfaces are included, the number of coats, prep and patching, the paint brand and sheen, who supplies the paint, and whether trim, ceilings, and doors are in the price. HomeGuide's questions include \"Does the estimate include prepping the room?\" and \"Does the estimate include cleanup costs?\" [[homeguide-paint]]",
    },
    {
      question: "Do painters' quotes include paint?",
      answer:
        "Ask. HomeGuide prices paint at $15–$50 per gallon and a DIY 12×12 room at $150–$300 for paint and supplies. A professional quote may include paint or leave it to the homeowner. Get that in writing. [[homeguide-paint]]",
    },
    {
      question: "How much does it cost to paint a room?",
      answer:
        "HomeGuide's February 6, 2026 guide prices a room at $300–$1,000 for walls only and $600–$2,000 for walls, trim, and ceilings. A 12×12 bedroom is $380–$1,400 walls only and $770–$2,900 with trim and ceiling. [[homeguide-paint]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices painting a room at $1–$3 per sq ft of surface area, and says labor is 70%–85% of the total. A quote that gives one lump sum hides coats, prep, and whether paint is included. Room ranges are on [[guide:interior-painting-cost-by-room]]. One whole interior priced as four rooms is on [[guide:1500-sq-ft-interior-painting-cost]]. [[homeguide-paint]]",
    },
    { type: "h2", text: "Lines a painting quote should show" },
    {
      type: "table",
      caption: "Painting quote lines and published prices, as printed by HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Rooms or area", "Each room, and whether walls only or walls, trim, and ceiling", "Room $300–$1,000 walls only; $600–$2,000 with trim and ceiling"],
        ["Coats", "Number of coats, and whether primer is included", "Ask"],
        ["Prep and patching", "What \"prep\" includes", "Major drywall repairs $300–$1,500+ per crack"],
        ["Paint", "Brand, line, and sheen, and who supplies it", "Paint $15–$50 per gallon"],
        ["Trim", "Baseboards and trim, or walls only", "$1–$4 per lin ft"],
        ["Ceiling", "Included, or walls only", "$1–$2 per sq ft"],
        ["Doors", "Painted, or not", "$100–$250 per door"],
        ["Minimum fee", "Whether a minimum applies", "$250–$500+"],
      ],
    },
    {
      type: "p",
      text: "Count gallons in the [[tool:paint-calculator|paint calculator]]. Planning steps are on [[guide:interior-paint-planning]]. Price your own rooms on [[hub:interior-painting-cost|the interior painting cost estimator]].",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No coat count.",
        "Paint not specified, or not clear who supplies it.",
        "\"Prep\" as a lump sum with no patching or primer named.",
        "Ceilings or trim assumed included when the price looks like a walls-only bid. HomeGuide prices those as separate ranges. [[homeguide-paint]]",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask a painter before hiring" },
    {
      type: "ul",
      items: [
        "Does the estimate include prepping the room? [[homeguide-paint]]",
        "Does the estimate include cleanup costs? [[homeguide-paint]]",
        "Do you charge extra to move the furniture? If yes, how much? [[homeguide-paint]]",
        "Which paint type and finish do you recommend for my room, and why? [[homeguide-paint]]",
        "Is there a warranty for the paint job? [[homeguide-paint]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide says labor is 70%–85% of a room painting total, at $1–$3 per sq ft, $400–$1,100 per room, or $20–$50 an hour. The Bureau of Labor Statistics' May 2025 national wages for painters are $18.00 at the 10th percentile, $23.75 at the median, and $37.89 at the 90th. Those are wages, not contractor billing rates. In a home built before 1978, EPA's Renovation, Repair and Painting rule applies to paid work that disturbs lead-based paint. [[homeguide-paint]] [[bls-oews-painters]] [[epa-rrp-lead-safe]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the painting bid on the [[tool:quote-checker|quote checker]]. Then compare the rooms with [[guide:interior-painting-cost-by-room]] and the 1,500 sq ft sample on [[guide:1500-sq-ft-interior-painting-cost]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const metalRoof: GuideDef = {
  slug: "metal-roof-vs-shingles-cost",
  title: "Metal roof vs shingles cost",
  description:
    "Standing-seam and exposed-fastener metal versus architectural shingles on a 2,000 sq ft roof: installed cost, lifespan, and cost per year of life.",
  dek: "The same 2,000 sq ft roof, priced two ways: architectural asphalt shingles, and metal as standing seam or exposed-fastener panels. Installed cost per square, lifespan, a cost-per-year comparison from the published ranges, and when each one wins.",
  updated: UPDATED,
  projectTypes: ["roofing"],
  toolSlugs: ["roofing-calculator"],
  related: ["roof-replacement-cost-2000-sq-ft", "what-to-look-for-in-a-roofing-quote", "how-to-read-a-quote"],
  sources: [
    "homeguide-metal-roof",
    "homeguide-roof-replacement",
    "homeguide-architectural-shingles",
    "bls-oews-roofers-2025",
  ],
  faq: [
    {
      question: "Is a metal roof more expensive than shingles?",
      answer:
        "Up front, yes. HomeGuide prices architectural shingles at $4–$6 per sq ft installed and metal at $5–$16. On a 2,000 sq ft roof that is $8,000–$12,000 for architectural shingles, arithmetic on the published rate, against HomeGuide's printed metal row of $10,000–$32,000 for 2,000 sq ft. [[homeguide-roof-replacement]] [[homeguide-metal-roof]]",
    },
    {
      question: "How long does a metal roof last compared with shingles?",
      answer:
        "HomeGuide's roof replacement guide lists architectural shingles at 20–30 years and metal at 30–80+ years. Its metal roof guide says a metal roof lasts 30 to 80+ years, and 30 to 50 years for corrugated metal in high-humidity climates. [[homeguide-roof-replacement]] [[homeguide-metal-roof]]",
    },
    {
      question: "Is a metal roof cheaper than shingles over time?",
      answer:
        "HomeGuide says a metal roof costs more up front than asphalt shingles, and that the cost of metal versus shingles is cheaper over the long term because metal lasts longer. Dividing the published installed ranges by the published lifespans is arithmetic on those figures, not a quote. [[homeguide-metal-roof]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's November 21, 2025 metal roof guide prices a metal roof at $5–$16 per sq ft installed, corrugated or sheet metal at $5–$12, and standing seam at $9–$16. Its November 7, 2025 roof replacement guide prices architectural shingles at $4–$6 per sq ft installed. This page puts those ranges on the same 2,000 sq ft roof. One shingle roof priced line by line is on [[guide:roof-replacement-cost-2000-sq-ft]]. [[homeguide-metal-roof]] [[homeguide-roof-replacement]]",
    },
    { type: "h2", text: "Installed cost on a 2,000 sq ft roof" },
    {
      type: "table",
      caption: "Published installed ranges for a 2,000 sq ft roof. The shingle total is arithmetic on HomeGuide's $4–$6 rate.",
      headers: ["Roof", "Published installed rate", "2,000 sq ft"],
      rows: [
        ["Architectural shingles", "$4–$6 per sq ft", "$8,000–$12,000, arithmetic on that rate"],
        ["Metal, all types, HomeGuide size table", "$5–$16 per sq ft", "$10,000–$32,000, printed on the metal guide"],
        ["Corrugated or sheet metal", "$5–$12 per sq ft; $500–$1,200 per square", "$10,000–$24,000, arithmetic on the per-sq-ft rate"],
        ["Standing seam", "$9–$16 per sq ft; $900–$1,600 per square", "$18,000–$32,000, arithmetic on the per-sq-ft rate"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide says one square is 100 sq ft, so a 2,000 sq ft roof is 20 squares. Count roof area in the [[tool:roofing-calculator|roofing calculator]]. The roofing estimator has a material toggle: [[hub:roofing-cost|the roof replacement cost estimator]] can be opened at 2,000 sq ft with architectural shingles, corrugated metal, or standing seam.",
    },
    { type: "h2", text: "BuildItCost roofing estimator, same 2,000 sq ft roof" },
    {
      type: "table",
      caption: "BuildItCost roofing estimator, 2,000 sq ft, one layer torn off, national. AI-assisted planning estimates, not quotes.",
      headers: ["Material", "Estimator total", "Per sq ft of roof"],
      rows: [
        ["Architectural shingles", "$10,000–$18,000", "$5–$9"],
        ["Corrugated or ribbed metal", "$12,000–$30,000", "$6–$15"],
        ["Standing seam metal", "$20,000–$38,000", "$10–$19"],
      ],
    },
    {
      type: "p",
      text: "Those estimator totals sit near or above the published installed rates because the estimator includes tear-off. HomeGuide prices tearing off shingles or metal at $1–$3 per sq ft. Open the estimator at 2,000 sq ft with the material you want: architectural shingles, corrugated metal, or standing seam. [[homeguide-roof-replacement]]",
    },
    { type: "h2", text: "Lifespan and cost per year of life" },
    {
      type: "table",
      caption: "Published lifespans, and arithmetic on the published 2,000 sq ft ranges divided by those years",
      headers: ["Roof", "Published lifespan", "Cost per year of life, arithmetic"],
      rows: [
        ["Architectural shingles", "20–30 years", "$8,000–$12,000 over 20–30 years is about $267–$600 a year"],
        ["Metal", "30–80+ years", "$10,000–$32,000 over 30–80 years is about $125–$1,067 a year"],
      ],
    },
    {
      type: "p",
      text: "The yearly figures are arithmetic on the published ranges, not a price either page printed. The spans overlap, so a short-lived metal roof is not automatically cheaper per year than a long-lived shingle roof. HomeGuide says metal lasts 2 to 3 times longer than asphalt shingles. [[homeguide-metal-roof]] [[homeguide-roof-replacement]]",
    },
    { type: "h2", text: "Insurance and resale notes from the published pages" },
    {
      type: "ul",
      items: [
        "HomeGuide says a new roof increases home value, with asphalt shingles at 60%–70% ROI and a metal roof up to 85% ROI. [[homeguide-roof-replacement]]",
        "HomeGuide's metal roof guide says metal roofs may reduce insurance premiums, and that copper may reduce premiums in fire-prone regions. It does not print a premium dollar amount. [[homeguide-metal-roof]]",
        "HomeGuide says most homeowners insurance covers roof replacement for accident or natural disaster, not for wear and tear. [[homeguide-roof-replacement]]",
      ],
    },
    { type: "h2", text: "When each wins" },
    {
      type: "ul",
      items: [
        "Shingles win on first cost. Architectural shingles are $4–$6 per sq ft installed, against $5–$16 for metal. [[homeguide-roof-replacement]] [[homeguide-metal-roof]]",
        "Exposed-fastener metal wins when the lower metal band matters more than concealed fasteners. HomeGuide prices corrugated at $5–$12 per sq ft and says exposed fasteners wear faster. [[homeguide-metal-roof]]",
        "Standing seam wins when a longer-lived concealed-fastener roof is the goal. HomeGuide prices it at $9–$16 per sq ft and says concealed fasteners last longer. [[homeguide-metal-roof]]",
        "HomeGuide says homes in heavy snow, high wind, and fire-prone areas see the highest ROI for metal. [[homeguide-metal-roof]]",
      ],
    },
    { type: "h2", text: "What a quote should still show" },
    {
      type: "p",
      text: "Tear-off, underlayment, flashing, decking unit prices, and the permit still belong on either bid. What a roofing quote should itemize is on [[guide:what-to-look-for-in-a-roofing-quote]]. Compare a bid on the [[tool:quote-checker|quote checker]]. The Bureau of Labor Statistics' national median wage for roofers is $26.65 an hour (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-roofers-2025]]",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. HomeGuide pages were read on December 28, 2026 or as dated in the source list. Any figure BuildItCost calculates, including the estimator totals and the cost-per-year arithmetic, is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const retainingPermit: GuideDef = {
  slug: "retaining-wall-permit-guide",
  title: "Retaining wall permit guide",
  description:
    "When a retaining wall needs a permit or engineering: IRC R404.4, IRC R105.2 examples from two cities, inspections, drainage, and how fees change a quote.",
  dek: "A retaining wall permit is a local rule sitting on top of the model code. This page cites IRC R404.4, the IRC R105.2 permit exemption as two cities print it, what inspections usually look at, and how permit and engineering fees change a quote. It is not a ruling for your lot.",
  updated: UPDATED,
  projectTypes: ["retaining"],
  toolSlugs: ["concrete-footing", "gravel-calculator"],
  related: ["retaining-wall-cost-by-material", "permit-basics", "how-to-read-a-quote"],
  sources: [
    "irc-r404-4",
    "irc-r105-island",
    "pt-retaining-walls",
    "blackdiamond-retaining",
    "homeguide-retaining",
  ],
  faq: [
    {
      question: "Do I need a permit for a retaining wall?",
      answer:
        "Often, depending on height, how the city measures height, and whether the wall supports a surcharge. Port Townsend's handout quotes 2021 IRC R105.2: retaining walls not over 4 feet, measured from the bottom of the footing to the top of the wall, are exempt unless they support a surcharge. Black Diamond uses the same model sentence and then treats 3 feet of exposed height as its local reading. Call your building department. [[pt-retaining-walls]] [[blackdiamond-retaining]]",
    },
    {
      question: "Do I need a permit for a 4 ft retaining wall?",
      answer:
        "Not from the model-code sentence alone. IRC R105.2, as Port Townsend prints it, exempts walls not over 4 feet measured from the bottom of the footing to the top, unless they support a surcharge. A 4 ft exposed face can be taller than 4 ft by that measurement. Black Diamond says a 4 ft retained height with a 12 inch footing corresponds to about 3 ft of exposed height. [[pt-retaining-walls]] [[blackdiamond-retaining]]",
    },
    {
      question: "When does IRC R404.4 require an engineered retaining wall?",
      answer:
        "2021 IRC R404.4 says retaining walls that are not laterally supported at the top and that retain more than 48 inches of unbalanced fill, or retaining walls exceeding 24 inches in height that resist lateral loads in addition to soil, shall be designed in accordance with accepted engineering practice. The section does not apply to foundation walls supporting buildings. [[irc-r404-4]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's January 16, 2026 retaining wall guide says most cities require permits for retaining walls over 3 to 4 feet tall, that permits cost $50–$450, and that walls 4 feet or higher usually need a structural engineer's design, with engineering fees of $500–$2,000+. Those are HomeGuide's summaries, not a city code. The model-code sentences and two city handouts are below. Cost by material is on [[guide:retaining-wall-cost-by-material]]. [[homeguide-retaining]]",
    },
    { type: "h2", text: "IRC R404.4: when engineering is required" },
    {
      type: "p",
      text: "The 2021 International Residential Code, section R404.4, says: \"Retaining walls that are not laterally supported at the top and that retain in excess of 48 inches (1219 mm) of unbalanced fill, or retaining walls exceeding 24 inches (610 mm) in height that resist lateral loads in addition to soil, shall be designed in accordance with accepted engineering practice to ensure stability against overturning, sliding, excessive foundation pressure and water uplift. Retaining walls shall be designed for a safety factor of 1.5 against lateral sliding and overturning. This section shall not apply to foundation walls supporting buildings.\" [[irc-r404-4]]",
    },
    {
      type: "p",
      text: "R404.4 is a design rule. It is not the permit exemption. A wall can be exempt from a permit under R105.2 and still need engineering under R404.4 if it resists a surcharge, and a city can require a permit at a lower height than either sentence.",
    },
    { type: "h2", text: "Two city handouts, two readings of the permit line" },
    {
      type: "table",
      caption: "Public municipal handouts on retaining-wall permits. Each city adopts and may amend the model code.",
      headers: ["City", "What the handout says", "Source"],
      rows: [
        [
          "Port Townsend, Washington",
          "Quotes 2021 IRC R105.2: retaining walls not over 4 feet, measured from the bottom of the footing to the top of the wall, unless supporting a surcharge. A surcharge wall needs an engineered design and a building permit regardless of height.",
          "Port Townsend retaining walls handout, Rev 3/24",
        ],
        [
          "Black Diamond, Washington",
          "Quotes IBC and IRC permit exemptions for walls not over 4 feet from the bottom of the footing to the top, unless supporting a surcharge. The city then interprets that as no permit for cantilever or segmental walls with 3 feet or less of exposed height and level backfill, and 2 feet or less for wood walls.",
          "Black Diamond retaining and rock walls handout",
        ],
      ],
    },
    {
      type: "p",
      text: "Port Townsend also says walls must be built on private property, that a wall over 30 inches needs a clear vision area at a corner, and that the owner must know the property line. Black Diamond asks for a site plan, engineered details, and calculations when a permit is required. Those are those two cities. Your city is a third document. [[pt-retaining-walls]] [[blackdiamond-retaining]]",
    },
    { type: "h2", text: "What inspections cover" },
    {
      type: "ul",
      items: [
        "Black Diamond's permit packet asks for a site plan showing the wall relative to buildings, pools, property lines, and easements, plus engineered construction details and calculations. [[blackdiamond-retaining]]",
        "The same handout says rock walls need a geotechnical engineer and monitoring during construction for stone placement, compaction, drainage, and face inclination. [[blackdiamond-retaining]]",
        "Port Townsend asks for a sketch of the wall, the soil to be imported or excavated, and the construction entrance. [[pt-retaining-walls]]",
        "HomeGuide says every retaining wall needs drainage, and prices a French drain at $10–$85+ per linear foot. Drainage is a common inspection point even when the handouts above do not list a separate drainage inspection. [[homeguide-retaining]]",
      ],
    },
    { type: "h2", text: "Drainage, setbacks, and surcharge" },
    {
      type: "ul",
      items: [
        "Surcharge, as Port Townsend defines it, is an overturning horizontal force from a building, tank, parking area, or an upward slope above the wall. A surcharge wall needs engineering and a permit regardless of height. [[pt-retaining-walls]]",
        "Black Diamond lists sloping retained soil, structure footings, vehicle loads, and solid fences subject to wind as surcharge examples. [[blackdiamond-retaining]]",
        "HomeGuide says walls over 4 feet need deeper foundations, and prices footings at $18–$55 per linear foot. Count a footing you have already sized in the [[tool:concrete-footing|concrete footing calculator]]. [[homeguide-retaining]]",
        "Setbacks are local. Port Townsend's handout is about property lines and the public right-of-way, not a national setback number. [[pt-retaining-walls]]",
      ],
    },
    { type: "h2", text: "How permit and engineering fees change a quote" },
    {
      type: "table",
      caption: "Published fee ranges. HomeGuide is a cost site, not a building department.",
      headers: ["Line", "Published cost", "Source"],
      rows: [
        ["Permit", "$50–$450", "HomeGuide retaining wall guide"],
        ["Engineering", "$500–$2,000+", "HomeGuide retaining wall guide"],
        ["Walls over 4 feet", "Additional engineering, permits, and deeper foundations", "HomeGuide retaining wall guide"],
      ],
    },
    {
      type: "p",
      text: "Ask each bidder to say in writing whether the permit, engineering, drainage, and inspections are included. Compare a bid on the [[tool:quote-checker|quote checker]]. Price a garden wall on [[hub:retaining-wall-cost|the retaining wall cost estimator]]. General permit notes are on [[guide:permit-basics]].",
    },
    { type: "h2", text: "Check your city" },
    {
      type: "ul",
      items: [
        "Ask how the city measures height: exposed face, or from the bottom of the footing to the top of the wall.",
        "Ask whether a slope, driveway, building, or fence on top of the wall counts as a surcharge.",
        "Ask whether a permit is required at your height, and what the fee is.",
        "Ask whether stamped engineering is required, and whether drainage details are part of the submittal.",
        "Ask about setbacks, easements, and whether the wall may sit on the property line.",
        "Take a sketch with length, height, and distances to buildings. A published cost page is not that drawing.",
      ],
    },
    {
      type: "note",
      text: "Code sentences and city handouts are copied from the named public sources. HomeGuide fee ranges are that site's summaries. This page does not invent a national permit threshold. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

export const batch1228Guides: GuideDef[] = [
  slab,
  patio,
  drywall,
  heatPump,
  tub,
  shed,
  basementBath,
  fenceQuote,
  deckQuote,
  sidingQuote,
  paintingQuote,
  metalRoof,
  retainingPermit,
]
