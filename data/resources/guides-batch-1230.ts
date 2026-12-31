import type { Block, Faq, GuideDef } from "@/data/resources/types"

/**
 * BuildItCost search-validated batch, December 30, 2026: nine sample jobs, four quote guides, and two guides.
 * Every dollar figure is a published range from a cited source, a BuildItCost estimator result, or the
 * BuildItCost price file (November 2026). Calculated figures are labeled as AI-assisted planning estimates.
 */

const UPDATED = "December 30, 2026"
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
  /** When set, these rows replace the tier table. Use this when materials are a range, not one number. */
  splitRows?: string[][]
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
  const rows: string[][] = job.splitRows ? job.splitRows : []
  if (!job.splitRows) {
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
  }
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

const carpet = sampleJob({
  slug: "cost-to-carpet-a-12x12-room",
  title: "Cost to carpet a 12x12 room",
  description:
    "Sample job: carpet for a 12x12 bedroom, 144 sq ft, with the materials list, labor split, price drivers, and extras contractor quotes leave out.",
  dek: "One bedroom, priced line by line: a 12×12 ft room, 144 sq ft, with carpet, pad, transitions, and baseboard. The materials list, the labor-versus-materials split, the lines that move the price, and the extras that quotes often leave out.",
  projectTypes: ["flooring"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["lvp-vs-laminate-vs-hardwood", "1000-sq-ft-lvp-flooring-cost", "what-to-look-for-in-a-flooring-quote", "how-to-read-a-quote"],
  sources: ["homeguide-carpet", "homeguide-flooring", "bls-oews-carpet-installers"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's October 31, 2025 carpet guide prices a 12×12 room at $250–$1,100 installed, and carpet at $2–$8 per sq ft. Multiplying 144 sq ft by $2–$8 is $288–$1,152. Those products are arithmetic on the published rate. This page takes one 12×12 bedroom and shows where the money goes. How carpet compares with other floors is on [[guide:lvp-vs-laminate-vs-hardwood]]. [[homeguide-carpet]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "144 sq ft of floor. BuildItCost's carpet recipe orders 155.52 sq ft with 8% waste. The CSV plan for this page used 10% waste, about 16 sq yd; this page uses the estimator's 8% so the quantities match.",
        "Pad, two transitions, fasteners, baseboard, and shoe molding.",
        "Old carpet removal is priced separately. HomeGuide lists removal at $0.70–$1.60 per sq ft.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the flooring installation estimator with 144 sq ft and carpet already filled in. The national AI-assisted planning estimate shown for that load, with no removal, is $280–$1,150. The estimator has a ZIP field to adjust labor for your area. [[hub:flooring-cost|The flooring cost estimator]] is the same page.",
    },
  ],
  splitIntro:
    "The flooring estimator prices 144 sq ft of carpet from HomeGuide's published split: materials $1–$5 per sq ft and installation labor $2–$8, which the estimator uses as the installed band. BuildItCost's own materials list for the same room, from the " + FILE + ", is in the next section. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "Flooring estimator, 144 sq ft of carpet, national. AI-assisted planning estimate, not a quote.",
  splitRowNames: ["Carpet, no removal", "Carpet, old carpet removed", "HomeGuide 12×12 room"],
  splitHeaders: ["Scenario", "Materials", "Labor range", "Total", "Labor share of the total"],
  splitRows: [
    ["Carpet, no removal", "$140–$720", "$140–$430", "$280–$1,150", "50%–37%"],
    ["Carpet, old carpet removed", "$140–$720", "$240–$660", "$380–$1,380", "63%–48%"],
    ["HomeGuide 12×12 room", "Not split on that page", "Not split on that page", "$250–$1,100", "Not split on that page"],
  ],
  tiers: [
    [140, 140, 430],
    [140, 240, 660],
    [0, 250, 1100],
  ],
  splitAfter: [
    {
      type: "p",
      text: "The first row is the estimator with no removal: materials $140–$720 and labor $140–$430. The page adds those parts, so the total shown is $280–$1,150. The second adds carpet removal, so labor is $240–$660 and the total shown is $380–$1,380. The third row is HomeGuide's printed 12×12 total, $250–$1,100, with no materials split. HomeGuide's carpet labor is $0.50–$1.50 per sq ft, which is $72–$216 for 144 sq ft, plus a $75–$150 minimum. [[homeguide-carpet]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $24.20 an hour for carpet installers (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-carpet-installers]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's flooring materials recipe for a 12×12 ft room with carpet chosen, priced from the " + FILE + ". Waste is included.",
  materialsCaption: "Materials for 144 sq ft of carpet. " + FILE + ".",
  materials: [
    ["Carpet: 155.52 sq ft (polyester / nylon 25–35 oz / wool-blend)", "$326.59", "$660.96", "$1,321.92"],
    ["Pad: 152 sq ft", "$83.60", "$129.20", "$243.20"],
    ["Transitions: 2", "$24", "$56", "$110"],
    ["Fasteners: 1 box", "$18", "$32", "$48"],
    ["Baseboard: 64 lin ft", "$73.60", "$134.40", "$281.60"],
    ["Shoe molding: 56 lin ft", "$30.80", "$53.20", "$100.80"],
    ["Materials total", "$556.59", "$1,065.76", "$2,105.52"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "The mid-range materials total, $1,065.76, sits above the estimator's $140–$720 materials band because the price file includes pad, transitions, and trim that the installed carpet rate may or may not itemize. HomeGuide lists pad at $0.25–$1.00 per sq ft and transitions at $25–$100 each. Count your own room with the [[tool:tile-flooring-calculator|tile and flooring calculator]]; the box math works for carpet even though thinset does not. [[homeguide-carpet]]",
    },
  ],
  drivers: [
    "Carpet grade and face weight. HomeGuide prices builder-grade carpet at $0.50–$1.50 per sq ft of material, mid-grade at $1.50–$6.00, and high-quality at $6.00–$21.00. Face weight under 30 oz is listed as lasting less than 7 years. [[homeguide-carpet]]",
    "Pad. HomeGuide prices pad material at $0.25–$1.00 per sq ft, and pad installed on its own at $0.75–$1.75. Many warranties require a stated pad. [[homeguide-carpet]]",
    "Furniture moving and old-carpet haul-away. HomeGuide prices furniture moving at $25–$75 per room and old carpet and pad removal at $0.70–$1.60 per sq ft, which is $100.80–$230.40 for 144 sq ft. [[homeguide-carpet]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a carpet quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Stairs", "$150–$600 for a flight of 13 stairs"],
    ["Subfloor repair or replacement", "$1.75–$4.70 per sq ft"],
    ["Installer minimum", "$75–$150"],
    ["Furniture moving", "$25–$75 per room"],
    ["Old carpet and pad removal", "$0.70–$1.60 per sq ft"],
    ["Baseboard removal and reinstall", "$1.85–$4.15 per lin ft"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide's questions for carpet installers include \"Does the quote include moving furniture and removing old carpet and padding?\" Ask each bidder to say in writing whether stairs, subfloor repair, and the minimum-job charge are included. Compare a bid on the [[tool:quote-checker|quote checker]]. What a flooring bid should itemize is on [[guide:what-to-look-for-in-a-flooring-quote]]. [[homeguide-carpet]]",
    },
  ],
  writing: [
    "The room size, the carpet grade, and the face weight. [[homeguide-carpet]]",
    "The pad weight, and whether the warranty requires it. [[homeguide-carpet]]",
    "Whether furniture moving, old-carpet removal, and haul-away are included. [[homeguide-carpet]]",
    "Whether stairs, subfloor repair, and the minimum charge are included. [[homeguide-carpet]]",
    "The price for your own floor is on [[hub:flooring-cost|the flooring installation cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to carpet a 12x12 room?",
      answer:
        "HomeGuide's October 31, 2025 carpet guide prices a 12×12 room at $250–$1,100 installed. The flooring estimator's AI-assisted planning estimate for 144 sq ft of carpet with no removal is $280–$1,150. With old carpet removed, the estimator shows $380–$1,380. [[homeguide-carpet]]",
    },
    {
      question: "How much carpet do I need for a 12x12 room?",
      answer:
        "A 12×12 room is 144 sq ft. BuildItCost's recipe orders 155.52 sq ft with 8% waste. HomeGuide notes that rooms with stairs, corners, or irregular shapes use more carpet because of cutting waste.",
    },
    {
      question: "What does a carpet quote often leave out?",
      answer:
        "Stairs, subfloor repair, furniture moving, and the installer's minimum. HomeGuide prices stairs at $150–$600 for a flight of 13 and a minimum at $75–$150. [[homeguide-carpet]]",
    },
  ],
})

const panel: GuideDef = {
  slug: "200-amp-panel-upgrade-cost",
  title: "200 amp panel upgrade cost",
  description:
    "Sample job: a 100-amp to 200-amp electrical panel upgrade, with published ranges, labor split, price drivers, and extras that quotes leave out.",
  dek: "One service upgrade, priced from published ranges: a 100-amp panel brought to 200 amps, with the panel, breakers, meter, and permit lines a quote should show. BuildItCost does not run an electrical estimator; compare a bid on the quote checker.",
  updated: UPDATED,
  projectTypes: ["addition"],
  toolSlugs: [],
  related: ["what-to-look-for-in-an-electrical-quote", "how-to-read-a-quote", "permit-basics", "hvac-replacement-cost-by-system"],
  sources: ["homeguide-electrical-panel", "homeguide-electrical-pricing", "bls-oews-electricians"],
  faq: [
    {
      question: "How much does a 200 amp panel upgrade cost?",
      answer:
        "HomeGuide's December 30, 2024 panel guide prices an upgrade from 100 to 200 amps at $1,300–$1,600, and a new 200-amp panel at $1,800–$2,500. A 200-amp upgrade can run up to $4,000 on the same page. [[homeguide-electrical-panel]]",
    },
    {
      question: "Is there a BuildItCost estimator for a panel upgrade?",
      answer:
        "No. The workspace has no electrical project type. Compare a bid on the quote checker, and read the published ranges on this page. A heat pump or HVAC job that needs more service is on the HVAC replacement guide.",
    },
    {
      question: "What does a panel upgrade quote often leave out?",
      answer:
        "Drywall patch, new EV or heat-pump circuits, utility fees, and a meter or service-drop move. HomeGuide prices a meter box replacement at $200–$500 and moving a panel at $1,000–$4,000. [[homeguide-electrical-panel]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's December 30, 2024 electrical panel guide prices an upgrade from 100 amps to 200 amps at $1,300–$1,600, and a new 200-amp panel at $1,800–$2,500. The same page says a 200-amp panel upgrade runs up to $4,000. This page takes one 100-to-200 amp sample and lists the lines a quote should show. What an electrical bid should itemize is on [[guide:what-to-look-for-in-an-electrical-quote]]. [[homeguide-electrical-panel]]",
    },
    { type: "h2", text: "What this sample job includes" },
    {
      type: "ul",
      items: [
        "A 200-amp panel with a main breaker. HomeGuide says a typical replacement takes 8 to 10 hours and includes 200-amp capability, a new panel with main breaker and ten circuit breakers, labor, and required materials.",
        "About 20 breakers as a planning count for a typical house. HomeGuide's sample package names ten circuit breakers; extra circuits are their own lines.",
        "Grounding and bonding as part of bringing the service up to code. HomeGuide says opening an old panel can turn up wiring that must be updated.",
        "A permit and inspection. HomeGuide says never to upgrade a panel without a permit.",
      ],
    },
    {
      type: "p",
      text: "There's no estimator for this job yet, so check a bid with the quote checker instead. BuildItCost's workspace has no electrical type, and the flooring, painting, and roofing estimators do not price a panel.",
    },
    { type: "h2", text: "Labor versus materials" },
    {
      type: "p",
      text: "HomeGuide says the biggest cost for most electrical work is labor. Electrician rates on the panel page are $40–$100 an hour, with the first hour at $75–$120, and labor for a panel replacement at $400–$800. A 200-amp panel bought at a home center is $41–$387 on that page, or $75–$870 in the unit-cost table. Those are published ranges, not a BuildItCost takeoff.",
    },
    {
      type: "table",
      caption: "Published 200-amp panel ranges, HomeGuide, December 30, 2024",
      headers: ["Line", "Published cost"],
      rows: [
        ["Upgrade from 100 to 200 amps", "$1,300–$1,600"],
        ["Install a new 200-amp panel", "$1,800–$2,500"],
        ["200-amp panel upgrade, upper figure on the page", "Up to $4,000"],
        ["Labor for a panel replacement", "$400–$800"],
        ["200-amp panel, retail unit", "$75–$870"],
        ["200-amp meter box, unit", "$85–$680"],
        ["Meter box replacement, installed", "$200–$500"],
      ],
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $30.38 an hour for electricians (May 2025). That is a wage, not a contractor billing rate. HomeGuide's February 11, 2026 electrical pricing guide lists electricians at $40–$100 an hour. [[bls-oews-electricians]] [[homeguide-electrical-pricing]]",
    },
    { type: "h2", text: "Materials list, line by line" },
    {
      type: "p",
      text: "BuildItCost has no electrical materials recipe, so this list uses only lines HomeGuide priced. A figure the sources do not publish is marked unavailable.",
    },
    {
      type: "table",
      caption: "Published panel-upgrade lines. HomeGuide, December 30, 2024, unless noted.",
      headers: ["Line", "Published cost"],
      rows: [
        ["200-amp panel, retail", "$75–$870"],
        ["Main breaker replacement, part only", "$40–$100, plus $40–$100 per hour to install"],
        ["Standard breaker replacement, installed", "$150–$200"],
        ["AFCI or GFCI breaker, retail", "$20–$100 each"],
        ["AFCI or GFCI circuit, professionally installed", "$130–$180"],
        ["200-amp meter box, retail", "$85–$680"],
        ["Meter box replacement, installed", "$200–$500"],
        ["Grounding rods and bonding hardware", "Unavailable as a separate published price"],
        ["Permit and inspection", "Named as required; fee not printed on this HomeGuide page"],
      ],
    },
    { type: "h2", text: "Top price drivers" },
    {
      type: "ul",
      items: [
        "Meter or service-drop relocation. HomeGuide prices moving an electrical panel at $1,000–$4,000. The low end is about 10 feet with nothing to repair. [[homeguide-electrical-panel]]",
        "Breaker count, including AFCI and GFCI. HomeGuide prices a professionally installed AFCI or GFCI circuit at $130–$180. A house that needs more than the ten breakers in the sample package will cost more. [[homeguide-electrical-panel]]",
        "Utility coordination. HomeGuide says the power company may need to install a new meter for $200–$500 or a new power supply. Utility fees themselves are not given a separate national price on that page. [[homeguide-electrical-panel]]",
      ],
    },
    { type: "h2", text: "Common extras contractors leave off quotes" },
    {
      type: "table",
      caption: "Published extras that a panel quote may omit, HomeGuide",
      headers: ["Line", "Published cost"],
      rows: [
        ["Drywall opened and patched", "Named as a possible extra; no separate price on the panel page"],
        ["Code updates found after the old panel is opened", "Named; priced only after inspection"],
        ["EV or heat-pump circuit", "HomeGuide electrical pricing: EV charging station $750–$2,600"],
        ["Panel move", "$1,000–$4,000"],
        ["New meter by the utility", "$200–$500"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide's February 11, 2026 electrical pricing guide lists an EV charging station at $750–$2,600. Ask each bidder to say in writing whether drywall patch, new dedicated circuits, the permit, and utility fees are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-electrical-pricing]] [[homeguide-electrical-panel]]",
    },
    { type: "h2", text: "Put these in writing" },
    {
      type: "ul",
      items: [
        "The existing amperage, the new amperage, and whether the job is an upgrade or a new panel. [[homeguide-electrical-panel]]",
        "The breaker count, and which circuits are AFCI or GFCI. [[homeguide-electrical-panel]]",
        "Whether the meter, mast, or service drop is replaced, and who coordinates the utility. [[homeguide-electrical-panel]]",
        "Whether the permit, inspection, and drywall patch are included. [[homeguide-electrical-panel]]",
      ],
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. This page does not invent a materials takeoff for a panel. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const gutters = sampleJob({
  slug: "gutter-cost-2000-sq-ft-house",
  title: "Gutter cost for a 2000 sq ft house",
  description:
    "Sample job: about 180 linear ft of aluminum gutters on a 2,000 sq ft house, with the materials list, labor split, and extras quotes leave out.",
  dek: "One ranch, priced line by line: about 180 linear ft of 5-inch aluminum gutter on a 2,000 sq ft single-story house, with downspouts, hangers, and elbows. The materials list, the labor split, the price drivers, and the extras quotes often leave out.",
  projectTypes: ["gutters"],
  toolSlugs: ["roofing-calculator"],
  related: ["roof-replacement-cost-2000-sq-ft", "how-to-read-a-quote", "permit-basics"],
  sources: ["homeguide-gutters", "bls-oews-sheet-metal", "bls-oews-roofers-2025"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's October 28, 2025 gutter guide lists a 2,000 sq ft single-story house at about 180 linear feet of gutter and $2,200–$4,500 installed. Aluminum is $10–$20 per linear foot. Multiplying 180 by $10–$20 is $1,800–$3,600. Those products are arithmetic on the published rate. This page takes one 180 ft aluminum job and shows where the money goes. A roof replacement on a similar house is on [[guide:roof-replacement-cost-2000-sq-ft]]. [[homeguide-gutters]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "180 linear feet of gutter: the estimator stores one eave as 90 ft and doubles it. Mid-range aluminum K-style, 0.032, is the loaded option.",
        "Downspouts, hangers every 2 ft, elbows, end caps, and sealant, from BuildItCost's gutter recipe.",
        "The CSV plan named about 60 ft of downspout. The estimator's mid-range list bills 64.8 lin ft of downspout with waste, so that is the count used here.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with 90 ft of eave, 28 ft of house depth, a 10 ft eave height, and aluminum already filled in. The mid-range AI-assisted planning estimate is $3,157.84–$3,877.84. The estimator has a ZIP field to adjust it for your area. The materials list for your own house is on [[hub:gutter-cost|the gutter cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's gutter estimate for 180 linear feet of aluminum lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost gutter estimate, 180 lin ft aluminum, materials and labor, national",
  tiers: [
    [1463.76, 720, 1260],
    [2077.84, 1080, 1800],
    [3314.6, 1620, 2700],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $2,077.84 and labor is $1,080–$1,800, so labor is 34%–46% of the combined total. The mid-range combined total, $3,157.84–$3,877.84, sits inside HomeGuide's $2,200–$4,500 for a 2,000 sq ft house. HomeGuide's aluminum rate of $10–$20 per foot is $1,800–$3,600 for 180 ft. Treat the published range as the check on a quote. [[homeguide-gutters]]",
    },
    {
      type: "p",
      text: "For a check on labor, the Bureau of Labor Statistics' national median wage is $29.71 an hour for sheet metal workers and $26.65 for roofers (May 2025). Those are wages, not contractor billing rates. [[bls-oews-sheet-metal]] [[bls-oews-roofers-2025]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's gutter materials recipe for 180 linear feet of aluminum, priced from the " + FILE + ". Waste is included.",
  materialsCaption: "Materials for 180 lin ft of aluminum gutter. " + FILE + ".",
  materials: [
    ["Gutter: 190.8 lin ft (0.027 / 0.032 / seamless-style 0.032)", "$1,030.32", "$1,373.76", "$2,194.20"],
    ["Downspout: 64.8 lin ft", "$181.44", "$298.08", "$486"],
    ["Hangers: 98", "$137.20", "$235.20", "$372.40"],
    ["Elbows: 19", "$60.80", "$98.80", "$152"],
    ["End caps: 4", "$12", "$18", "$26"],
    ["Sealant: 6 tubes", "$42", "$54", "$84"],
    ["Materials total", "$1,463.76", "$2,077.84", "$3,314.60"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Gutter is the largest line at every tier. HomeGuide says most residential homes use 5-inch K-style gutters, and that 6-inch gutters add $1–$2 per linear foot. Seamless gutters cost $3–$5+ more per linear foot than sectional. Count roof area with the [[tool:roofing-calculator|roofing calculator]] if you are replacing the roof at the same time. [[homeguide-gutters]]",
    },
  ],
  drivers: [
    "Material. HomeGuide prices aluminum at $10–$20 per linear foot installed, steel at $10–$35, and copper at $25–$40. This sample uses aluminum. [[homeguide-gutters]]",
    "Stories and roof pitch. HomeGuide says two-story homes add $1–$3+ per linear foot, and difficult roof access can add 10%–30%. This sample is a single-story ranch. [[homeguide-gutters]]",
    "Downspout count. HomeGuide prices downspouts at $30–$75 each installed. The estimator counts outlets from the eave length; a house that needs more drops will cost more. [[homeguide-gutters]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a gutter quote, as printed by HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Removing and disposing of existing gutters", "$50–$200"],
    ["Fascia board replacement", "$5–$12 per lin ft"],
    ["Fascia and soffit replacement", "$9–$34 per lin ft"],
    ["Gutter guards", "$15–$45 per lin ft installed"],
    ["Splash blocks or extensions", "$10–$50 per downspout"],
    ["Permit, where a city requires one", "$50–$200"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Ask each bidder to say in writing whether old-gutter removal, fascia repair, guards, and underground drains are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-gutters]]",
    },
  ],
  writing: [
    "The linear feet, the material, and the gutter size. [[homeguide-gutters]]",
    "The downspout count, and whether splash blocks are included. [[homeguide-gutters]]",
    "Whether old gutters are removed, and whether fascia repair is included. [[homeguide-gutters]]",
    "The price for your own house is on [[hub:gutter-cost|the gutter cost estimator]].",
  ],
  faq: [
    {
      question: "How much do gutters cost for a 2000 sq ft house?",
      answer:
        "HomeGuide's October 28, 2025 gutter guide lists a 2,000 sq ft single-story house at about 180 linear feet and $2,200–$4,500. BuildItCost's mid-range aluminum estimate for 180 lin ft, materials plus its labor planning range, is $3,157.84–$3,877.84. [[homeguide-gutters]]",
    },
    {
      question: "How many linear feet of gutter does a 2000 sq ft house need?",
      answer:
        "HomeGuide lists about 180 linear feet for a 2,000 sq ft single-story house with a straightforward roofline. The estimator doubles a 90 ft eave to reach that 180 ft. [[homeguide-gutters]]",
    },
    {
      question: "What does a gutter quote often leave out?",
      answer:
        "Old gutter removal, fascia repair, guards, and splash blocks. HomeGuide prices removal at $50–$200 and guards at $15–$45 per linear foot. [[homeguide-gutters]]",
    },
  ],
})

const exteriorPaint = sampleJob({
  slug: "2000-sq-ft-exterior-painting-cost",
  title: "2000 sq ft exterior painting cost",
  description:
    "Sample job: exterior paint for a 2,000 sq ft house, with published ranges, labor split, price drivers, and extras painting quotes leave out.",
  dek: "One house, priced from published ranges: the exterior of a 2,000 sq ft home, with siding, trim, prep, and two coats. BuildItCost's painting estimator is interior only; the paint calculator counts gallons, and the installed ranges below come from HomeGuide.",
  projectTypes: ["painting", "siding"],
  toolSlugs: ["paint-calculator", "siding-calculator"],
  related: ["1500-sq-ft-interior-painting-cost", "what-to-look-for-in-a-painting-quote", "interior-painting-cost-by-room"],
  sources: ["homeguide-exterior-paint", "bls-oews-painters", "epa-rrp-lead-safe"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's July 9, 2025 exterior painting guide prices a 2,000 sq ft house at $3,000–$10,000, or $1.50–$5.00 per sq ft. Its size table lists the same house at about 1,700 sq ft of paintable area and $2,600–$8,500. The CSV plan named 2,500–3,000 sq ft of paintable siding; HomeGuide's published paintable area for this house size is 1,700 sq ft, so that is the figure used here. Interior painting by room is on [[guide:interior-painting-cost-by-room]]. [[homeguide-exterior-paint]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "A 2,000 sq ft house exterior. HomeGuide's size table uses about 1,700 sq ft of paintable area for that house.",
        "Two coats. HomeGuide says a 2,000 sq ft home usually needs 5 to 10 gallons for two coats, at 250–400 sq ft per gallon.",
        "Prep and caulk as part of the published installed range. Power-washing, wood-rot repair, and a deck or fence are separate.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the paint calculator. BuildItCost's painting estimator and the painting workspace price interior rooms, not a house exterior, so this button does not open an installed exterior total. Count gallons for a measured wall in the [[tool:paint-calculator|paint calculator]], and siding squares in the [[tool:siding-calculator|siding calculator]]. The installed price to compare with a quote is HomeGuide's published range.",
    },
  ],
  splitIntro:
    "HomeGuide does not print a materials-versus-labor split for exterior painting. The rows below are published installed totals. A materials-only dollar split is unavailable. These published ranges are planning prices, not quotes.",
  splitCaption: "Published exterior painting totals for a 2,000 sq ft house, HomeGuide, July 9, 2025",
  splitRowNames: ["Size-table row, 1,700 sq ft paintable", "Headline total, 2,000 sq ft house", "Vinyl siding, arithmetic on 1,700 sq ft"],
  splitHeaders: ["Scenario", "Materials", "Labor range", "Installed total", "Labor share of the total"],
  splitRows: [
    ["Size-table row, 1,700 sq ft paintable", "Not split on that page", "Not split on that page", "$2,600–$8,500", "Not split on that page"],
    ["Headline total, 2,000 sq ft house", "Not split on that page", "Not split on that page", "$3,000–$10,000", "Not split on that page"],
    ["Vinyl siding, arithmetic on 1,700 sq ft", "Not split on that page", "Not split on that page", "$2,550–$7,650", "Not split on that page"],
  ],
  tiers: [
    [0, 2600, 8500],
    [0, 3000, 10000],
    [0, 2550, 7650],
  ],
  splitAfter: [
    {
      type: "p",
      text: "The materials cells are zero because HomeGuide does not split this job. Vinyl siding is $1.50–$4.50 per sq ft; multiplying 1,700 by that rate is $2,550–$7,650, which is arithmetic, not a total HomeGuide printed. Paint is $20–$80 per gallon, and premium paint is $100+ per gallon. Labor is $25–$75 per hour. [[homeguide-exterior-paint]]",
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $23.75 an hour for painters (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-painters]]",
    },
  ],
  materialsIntro:
    "HomeGuide publishes gallons and paint prices, not a full exterior takeoff. Lines the source does not price are marked unavailable.",
  materialsCaption: "Published exterior paint materials for a 2,000 sq ft house, HomeGuide",
  materialsHeaders: ["Line", "Published figure", "Notes", "Source"],
  materials: [
    ["Paint, two coats", "5–10 gallons", "250–400 sq ft per gallon", "HomeGuide exterior painting"],
    ["Paint price", "$20–$80 per gallon", "Premium $100+ per gallon", "HomeGuide exterior painting"],
    ["Paint cost, arithmetic", "$100–$800", "5–10 gallons times $20–$80", "BuildItCost arithmetic"],
    ["Primer", "Unavailable as a separate exterior price", "Wood may need primer", "HomeGuide exterior painting"],
    ["Caulk and prep materials", "Unavailable as a separate price", "Prep is named as a cost factor", "HomeGuide exterior painting"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "The $100–$800 paint-cost product is arithmetic on HomeGuide's gallon count and gallon price. It is not an installed total. Count gallons for a wall you have measured in the [[tool:paint-calculator|paint calculator]]. [[homeguide-exterior-paint]]",
    },
  ],
  drivers: [
    "Siding type and condition. HomeGuide prices wood at $1.50–$5.00 per sq ft, vinyl at $1.50–$4.50, stucco at $2–$5, and brick at $2.50–$5. [[homeguide-exterior-paint]]",
    "Stories and access. HomeGuide says larger, multi-story homes need more paint, labor, and equipment than one-story houses. [[homeguide-exterior-paint]]",
    "Scraping and lead-safe prep. HomeGuide prices lead paint removal at $6–$17 per sq ft. EPA's Renovation, Repair and Painting rule applies to paid work that disturbs lead-based paint in homes built before 1978. [[homeguide-exterior-paint]] [[epa-rrp-lead-safe]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in an exterior painting quote, HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Exterior trim", "$1–$4 per lin ft"],
    ["Garage door", "$1–$4 per sq ft, or $100–$680"],
    ["Front door", "$1–$5 per sq ft, or $100–$400"],
    ["Deck", "$2–$5 per sq ft, or $600–$2,000"],
    ["Fence", "$1–$3 per sq ft, or $300–$2,800"],
    ["Lead paint removal", "$6–$17 per sq ft"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide names wood rot, power-washing, and color changes as cost factors without a separate national price on this page, so those lines are unavailable here. Ask each bidder to say in writing whether rot repair, washing, trim, and a deck or fence are included. Compare a bid on the [[tool:quote-checker|quote checker]]. What a painting bid should itemize is on [[guide:what-to-look-for-in-a-painting-quote]]. [[homeguide-exterior-paint]]",
    },
  ],
  writing: [
    "The paintable area, the siding type, and the number of coats. [[homeguide-exterior-paint]]",
    "The paint brand, and whether primer is included. [[homeguide-exterior-paint]]",
    "Whether washing, scraping, and rot repair are included. [[homeguide-exterior-paint]]",
    "Whether trim, doors, a deck, or a fence are in the price. [[homeguide-exterior-paint]]",
  ],
  faq: [
    {
      question: "How much does it cost to paint the exterior of a 2000 sq ft house?",
      answer:
        "HomeGuide's July 9, 2025 exterior painting guide prices a 2,000 sq ft house at $3,000–$10,000, and its size table lists about 1,700 sq ft of paintable area at $2,600–$8,500. [[homeguide-exterior-paint]]",
    },
    {
      question: "How many gallons of paint does a 2000 sq ft house need?",
      answer:
        "HomeGuide says a 2,000 sq ft home usually requires 5 to 10 gallons to cover two coats, at about one gallon per 250 to 400 sq ft. [[homeguide-exterior-paint]]",
    },
    {
      question: "What does an exterior painting quote often leave out?",
      answer:
        "Wood-rot repair, power-washing, and a deck or fence. HomeGuide prices deck painting at $2–$5 per sq ft and fence painting at $1–$3 per sq ft. [[homeguide-exterior-paint]]",
    },
  ],
})

const garage = sampleJob({
  slug: "24x24-garage-cost",
  title: "24x24 garage cost",
  description:
    "Sample job: a 24x24 detached garage, 576 sq ft, with published ranges, the slab materials list, price drivers, and extras contractor quotes leave out.",
  dek: "One 2-car garage, priced from published ranges and a slab list: a 24×24 ft detached garage, 576 sq ft. HomeGuide's installed range, the lines that move the price, and the extras quotes often leave out. The Load button opens the 24×24 slab estimator, because BuildItCost has no garage estimator.",
  projectTypes: ["concrete", "shed"],
  toolSlugs: ["concrete-slab", "lumber-calculator"],
  related: ["20x20-concrete-slab-cost", "12x16-shed-cost", "shed-foundation-cost", "what-to-look-for-in-a-concrete-quote"],
  sources: ["homeguide-garage", "homeguide-concrete-slab", "bls-oews-carpenters"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's January 21, 2026 detached garage guide prices a 24×24 garage, 576 sq ft, at $28,800–$57,600, from $50–$100 per sq ft. A 2-car detached garage overall is $20,000–$57,600. This page takes one 24×24 stick-built garage and shows the published lines. A smaller slab is on [[guide:20x20-concrete-slab-cost]]. [[homeguide-garage]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "576 sq ft of floor. HomeGuide's size table prices this footprint at $28,800–$57,600.",
        "A 4-inch slab as the foundation the Load button opens. HomeGuide prices a 2-car garage foundation at $2,400–$6,900.",
        "Framing, siding, roof, a garage door, an entry door, and basic electrical, using HomeGuide's 2-car component table.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with a 24×24 ft slab and the 4 inch slab option already filled in. The mid-range estimate for that slab is $4,586.50–$5,738.50. That total is the slab, not the finished garage. Count yards with the [[tool:concrete-slab|concrete slab calculator]] and framing lumber with the [[tool:lumber-calculator|lumber calculator]].",
    },
  ],
  splitIntro:
    "HomeGuide says labor is about 50% of a detached garage. The slab rows are BuildItCost's estimator. The garage row is HomeGuide's installed total, with no materials split, so the materials cell is zero. These are planning prices, not quotes.",
  splitCaption: "24×24 garage: HomeGuide installed range, and BuildItCost slab estimate, national",
  splitRowNames: ["Slab, budget", "Slab, mid-range", "Slab, premium"],
  tiers: [
    [2382.28, 1728, 2880],
    [2858.5, 1728, 2880],
    [3505.44, 1728, 2880],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range the slab is $2,858.50 in materials and $1,728–$2,880 in labor, totaling $4,586.50–$5,738.50. Labor is HomeGuide's $3–$5 per sq ft slab band. HomeGuide's foundation line for a 2-car garage is $2,400–$6,900, which is a different scope from this 4-inch materials-plus-labor slab. The finished garage remains $28,800–$57,600 on HomeGuide. [[homeguide-garage]] [[homeguide-concrete-slab]]",
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-carpenters]]",
    },
  ],
  materialsIntro:
    "The first table is HomeGuide's published 2-car component ranges. The second is BuildItCost's 24×24 slab recipe, which is the list the Load button opens.",
  materialsCaption: "Published 2-car detached garage lines, HomeGuide, January 21, 2026",
  materialsHeaders: ["Line", "Published cost", "Notes", "Source"],
  materials: [
    ["Concrete foundation", "$2,400–$6,900", "2-car garage", "HomeGuide"],
    ["Framing", "$3,200–$8,000", "2-car garage", "HomeGuide"],
    ["Roof framing", "$2,300–$11,600", "2-car garage", "HomeGuide"],
    ["Roof shingles", "$1,100–$3,600", "2-car garage", "HomeGuide"],
    ["Siding", "$2,000–$6,500", "2-car garage", "HomeGuide"],
    ["Garage door", "$800–$1,800", "2-car garage", "HomeGuide"],
    ["Garage door opener", "$300–$900", "2-car garage", "HomeGuide"],
    ["Exterior door", "$300–$1,000", "2-car garage", "HomeGuide"],
    ["Electrical wiring", "$1,600–$5,200", "2-car garage", "HomeGuide"],
    ["Permit", "$150–$500", "Detached garage", "HomeGuide"],
  ],
  materialsAfter: [
    {
      type: "table",
      caption: "BuildItCost slab materials, 24×24 ft, 4 in. " + FILE + ".",
      headers: ["Line", "Budget", "Mid-range", "Premium"],
      rows: [
        ["Ready-mix", "$1,550", "$1,780", "$1,627.50 plus $410.75 short-load"],
        ["Gravel base: 7.82 cu yd", "$297.24", "$359.82", "$453.69"],
        ["Wire mesh: 5 rolls", "$240", "$315", "$412.50"],
        ["Vapor barrier: 2 rolls", "$128", "$192", "$304"],
        ["Form boards: 100.8 lin ft", "$115.92", "$146.16", "$186.48"],
        ["Form stakes: 27", "$29.70", "$37.80", "$70.20"],
        ["Expansion joint: 25.2 lin ft", "$21.42", "$27.72", "$40.32"],
        ["Materials total", "$2,382.28", "$2,858.50", "$3,505.44"],
      ],
    },
    {
      type: "p",
      text: "The CSV plan named a thickened-edge slab, OSB, vinyl siding, an asphalt roof, a 16×7 door, and basic electrical. HomeGuide's component table is for a 2-car garage and does not print those exact specs, so the published lines above stay as HomeGuide wrote them. Prefab garages are $7,200–$26,000, not including installation or the foundation. [[homeguide-garage]]",
    },
  ],
  drivers: [
    "Foundation. HomeGuide prices a 2-car garage foundation at $2,400–$6,900. The Load button prices a 24×24 4-inch slab. [[homeguide-garage]]",
    "Finish level and electrical. HomeGuide prices garage drywall at $1,000–$3,900, insulation at $800–$5,100, and electrical wiring at $1,600–$5,200. [[homeguide-garage]]",
    "Kit versus stick-built. HomeGuide prices prefabricated or modular garages at $7,200–$26,000, not including installation or the foundation. [[homeguide-garage]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a garage quote, HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Permit", "$150–$500"],
    ["Driveway", "$3–$12 per sq ft, or $1,700–$6,900 for a 2-car driveway"],
    ["Insulation", "$800–$5,100"],
    ["Drywall", "$1,000–$3,900"],
    ["Gutters", "$300–$1,100"],
    ["Plumbing, per fixture", "$450–$1,800"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "HomeGuide says you need a permit to build a detached garage. A survey and utility trenching are not given a separate price on that page, so those figures are unavailable. Ask each bidder to say in writing whether the permit, driveway apron, insulation, drywall, and utility trench are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-garage]]",
    },
  ],
  writing: [
    "The footprint, and whether the price is stick-built or a kit. [[homeguide-garage]]",
    "The slab thickness, and whether a thickened edge is included.",
    "Whether the permit, driveway, insulation, and electrical are included. [[homeguide-garage]]",
    "The slab price for your own size is on [[hub:concrete-slab-cost|the concrete slab cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 24x24 garage cost?",
      answer:
        "HomeGuide's January 21, 2026 detached garage guide prices a 24×24 garage at $28,800–$57,600. BuildItCost's mid-range estimate for the 24×24 4-inch slab alone is $4,586.50–$5,738.50. [[homeguide-garage]]",
    },
    {
      question: "Does a detached garage need a permit?",
      answer:
        "HomeGuide says yes, and prices the permit at $150–$500. Structural, electrical, and plumbing work may need more than one permit. Your city sets the actual fee. [[homeguide-garage]]",
    },
    {
      question: "What does a garage quote often leave out?",
      answer:
        "The permit, a driveway apron, insulation, drywall, and utility trenching. HomeGuide prices a 2-car driveway at $1,700–$6,900. [[homeguide-garage]]",
    },
  ],
})

const chainLink = sampleJob({
  slug: "200-ft-chain-link-fence-cost",
  title: "200 ft chain link fence cost",
  description:
    "Sample job: 200 ft of 4 ft chain link fence, with published ranges, labor split, price drivers, and extras contractor fence quotes leave out.",
  dek: "One run, priced from published ranges: 200 linear ft of 4 ft galvanized chain link, with a walk gate and a drive gate. The Load button opens the wood-fence estimator at 200 ft and 4 ft, because that estimator has no chain-link option.",
  projectTypes: ["fence"],
  toolSlugs: ["fence-calculator", "concrete-post-holes"],
  related: ["wood-fence-cost-per-foot", "what-to-look-for-in-a-fence-quote", "plan-a-wood-fence", "permit-basics"],
  sources: ["homeguide-chain-link", "homeguide-fence", "bls-oews-fence-erectors"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's August 4, 2025 chain-link guide prices a 200 ft fence at $2,000–$8,000 installed, and a 4 ft fence at $10–$20+ per linear foot. Multiplying 200 by $10–$20 is $2,000–$4,000. Those products are arithmetic on the 4 ft rate. Wood fence cost per foot is on [[guide:wood-fence-cost-per-foot]]. [[homeguide-chain-link]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "200 linear feet of 4 ft galvanized chain link. HomeGuide prices 4 ft material at $5–$10 per linear foot and installed work at $10–$20+.",
        "Posts every 6 to 10 feet, at $15–$30+ each. Terminal posts at corners and gates cost more.",
        "One walk gate and one drive gate. HomeGuide prices a single swing gate at $80–$200 and a double swing gate at $175–$500, before installation.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with a 200 ft run, a 4 ft height, and the pressure-treated picket option already filled in. The mid-range estimate for that wood load is $5,546.90–$6,546.90. That total is a wood picket fence, not chain link. The fence estimator has no chain-link variant. Chain-link prices on this page come from HomeGuide. Count wood posts in the [[tool:fence-calculator|fence calculator]].",
    },
  ],
  splitIntro:
    "HomeGuide says labor is about 50% of a chain-link fence, at $5–$20 per linear foot. The wood-estimator rows are the Load button's output. These are planning prices, not quotes.",
  splitCaption: "200 ft fence: HomeGuide chain-link ranges, and the wood estimator the Load button opens",
  splitRowNames: ["Chain link, 4 ft, arithmetic", "Chain link, 200 ft table", "Wood picket estimator, mid-range"],
  splitHeaders: ["Scenario", "Materials", "Labor range", "Total", "Labor share of the total"],
  splitRows: [
    ["Chain link, 4 ft, arithmetic", "$1,000–$2,000", "$1,000–$4,000", "$2,000–$6,000", "50%–67%"],
    ["Chain link, 200 ft table", "Not split on that page", "Not split on that page", "$2,000–$8,000", "Not split on that page"],
    ["Wood picket estimator, mid-range", "$2,546.90", "$3,000–$4,000", "$5,546.90–$6,546.90", "54%–61%"],
  ],
  tiers: [
    [1000, 1000, 4000],
    [0, 2000, 8000],
    [2546.9, 3000, 4000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "The first row multiplies 200 ft by HomeGuide's 4 ft material rate of $5–$10 and labor rate of $5–$20. The second row is HomeGuide's printed 200 ft total, $2,000–$8,000, which is not limited to 4 ft. The third row is the wood picket estimator the Load button opens: $2,546.90 materials plus $3,000–$4,000 labor, totaling $5,546.90–$6,546.90. Labor is HomeGuide's $15–$20 per linear foot privacy-fence band. [[homeguide-chain-link]] [[homeguide-fence]]",
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $23.07 an hour for fence erectors (May 2025). That is a wage, not a contractor billing rate. HomeGuide prices chain-link installers at $25–$50 per hour. [[bls-oews-fence-erectors]] [[homeguide-chain-link]]",
    },
  ],
  materialsIntro:
    "BuildItCost has no chain-link materials recipe. This list uses HomeGuide's published chain-link prices. A post count is not invented: HomeGuide gives spacing, not a count for 200 ft.",
  materialsCaption: "Published chain-link lines for a 4 ft fence, HomeGuide, August 4, 2025",
  materialsHeaders: ["Line", "Published cost", "Notes", "Source"],
  materials: [
    ["4 ft material", "$5–$10 per lin ft", "Installed $10–$20+", "HomeGuide"],
    ["Posts", "$15–$30+ each", "Every 6 to 10 feet", "HomeGuide"],
    ["Walk gate, 3–6 ft", "$80–$200", "Before installation", "HomeGuide"],
    ["Drive gate, 8–12 ft", "$175–$500", "Before installation", "HomeGuide"],
    ["Galvanized installed", "$10–$40 per lin ft", "Most economical type", "HomeGuide"],
    ["Vinyl-coated installed", "$30–$60 per lin ft", "Coating raises the price", "HomeGuide"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "HomeGuide says standard mesh is 2 inches, and 1-inch mesh can double or triple the cost. Privacy slats are $5–$18 per linear foot. [[homeguide-chain-link]]",
    },
  ],
  drivers: [
    "Height. HomeGuide prices 4 ft chain link at $10–$20+ per linear foot installed, 6 ft at $13–$30+, and 8 ft at $20–$40+. [[homeguide-chain-link]]",
    "Galvanized versus vinyl-coated. Galvanized is $10–$40 per linear foot installed; vinyl-coated is $30–$60. [[homeguide-chain-link]]",
    "Gate count. A walk gate and a drive gate are separate published lines, before installation. [[homeguide-chain-link]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a chain-link quote, HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Old fence removal", "$3–$5 per lin ft"],
    ["Land survey", "$300–$900"],
    ["Permit", "$40–$150+"],
    ["Privacy slats", "$5–$18 per lin ft"],
    ["Yard grading, small yard", "$500–$1,000"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Ask each bidder to say in writing whether old-fence removal, a survey, the permit, and privacy slats are included. Compare a bid on the [[tool:quote-checker|quote checker]]. What a fence bid should itemize is on [[guide:what-to-look-for-in-a-fence-quote]]. [[homeguide-chain-link]]",
    },
  ],
  writing: [
    "The length, the height, and whether the fabric is galvanized or vinyl-coated. [[homeguide-chain-link]]",
    "The post spacing, and whether terminal posts are priced separately. [[homeguide-chain-link]]",
    "Each gate as its own line, with hardware. [[homeguide-chain-link]]",
    "Whether removal, a survey, and the permit are included. [[homeguide-chain-link]]",
  ],
  faq: [
    {
      question: "How much does 200 ft of chain link fence cost?",
      answer:
        "HomeGuide's August 4, 2025 chain-link guide prices 200 ft at $2,000–$8,000 installed. A 4 ft fence is $10–$20+ per linear foot, which is $2,000–$4,000+ for 200 ft. [[homeguide-chain-link]]",
    },
    {
      question: "Does the Load button price chain link?",
      answer:
        "No. The fence estimator prices a wood fence. The button opens a 200 ft, 4 ft pressure-treated picket fence. The mid-range total for that wood load is $5,546.90–$6,546.90. Chain-link prices on this page are HomeGuide's.",
    },
    {
      question: "What does a chain-link quote often leave out?",
      answer:
        "Old fence removal, a survey, the permit, and privacy slats. HomeGuide prices removal at $3–$5 per linear foot and a permit at $40–$150+. [[homeguide-chain-link]]",
    },
  ],
})

const attic: GuideDef = {
  slug: "1000-sq-ft-attic-insulation-cost",
  title: "1000 sq ft attic insulation cost",
  description:
    "Sample job: blown-in insulation for a 1,000 sq ft attic, with published ranges, labor split, price drivers, and extras contractor quotes leave out.",
  dek: "One attic, priced from published ranges: 1,000 sq ft topped up toward R-49 with blown cellulose or fiberglass, plus air sealing, baffles, and the hatch. BuildItCost does not run an insulation estimator; compare a bid on the quote checker.",
  updated: UPDATED,
  projectTypes: ["basement"],
  toolSlugs: [],
  related: ["hvac-replacement-cost-by-system", "home-project-cost-report", "how-to-read-a-quote", "1000-sq-ft-basement-finishing-cost"],
  sources: ["homeguide-attic-insulation", "homeguide-blown-in", "bls-oews-insulation-workers"],
  faq: [
    {
      question: "How much does it cost to insulate a 1000 sq ft attic?",
      answer:
        "HomeGuide's January 13, 2026 attic guide prices a 1,000 sq ft attic at $1,000–$4,000 installed. Its November 5, 2025 blown-in guide prices 1,000 sq ft of blown-in attic insulation at $900–$2,400, and R-49 at $1,100–$1,900 per 1,000 sq ft. [[homeguide-attic-insulation]] [[homeguide-blown-in]]",
    },
    {
      question: "Is there a BuildItCost estimator for attic insulation?",
      answer:
        "No. The workspace has no insulation project type. Compare a bid on the quote checker, and use the published ranges on this page.",
    },
    {
      question: "What does an attic insulation quote often leave out?",
      answer:
        "Old insulation removal, air sealing, vent baffles, and hatch insulation. HomeGuide prices removal at $1–$2 per sq ft, air sealing at $350–$3,000, and baffles at $2–$3 each. [[homeguide-attic-insulation]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's January 13, 2026 attic insulation guide prices a 1,000 sq ft attic at $1,000–$4,000 installed, and attic insulation overall at $1–$4 per sq ft. Its blown-in guide prices 1,000 sq ft of blown-in attic insulation at $900–$2,400. This page takes one 1,000 sq ft attic and lists the lines a quote should show. HVAC replacement, which insulation can change, is on [[guide:hvac-replacement-cost-by-system]]. [[homeguide-attic-insulation]] [[homeguide-blown-in]]",
    },
    { type: "h2", text: "What this sample job includes" },
    {
      type: "ul",
      items: [
        "1,000 sq ft of attic floor. The CSV plan starts from existing R-13 and tops up to R-49. HomeGuide's R-49 row is 24–26 bags per 1,000 sq ft, $720–$1,000 of material, and $1,100–$1,900 installed.",
        "Blown cellulose or fiberglass. HomeGuide prices blown-in fiberglass at $1.00–$2.80 per sq ft installed and cellulose at $1.20–$2.80.",
        "Air sealing, soffit baffles, and the hatch, priced as separate published lines when the quote leaves them out.",
      ],
    },
    {
      type: "p",
      text: "There's no estimator for this job yet, so check a bid with the quote checker instead. BuildItCost's workspace has no insulation type.",
    },
    { type: "h2", text: "Labor versus materials" },
    {
      type: "p",
      text: "HomeGuide prices blown-in labor at $0.70–$1.70 per sq ft, which is $700–$1,700 for 1,000 sq ft. Attic insulation labor overall is $0.50–$1.30 per sq ft. The R-49 row lists 10.0–11.0 labor hours per 1,000 sq ft. [[homeguide-blown-in]] [[homeguide-attic-insulation]]",
    },
    {
      type: "table",
      caption: "Published 1,000 sq ft attic insulation ranges, HomeGuide",
      headers: ["Line", "Published cost"],
      rows: [
        ["1,000 sq ft attic, any type", "$1,000–$4,000"],
        ["Blown-in attic, 1,000 sq ft", "$900–$2,400"],
        ["R-49 blown-in, per 1,000 sq ft", "$1,100–$1,900"],
        ["R-49 material", "$720–$1,000"],
        ["Blown-in labor", "$0.70–$1.70 per sq ft"],
        ["Remove old insulation", "$1–$2 per sq ft"],
      ],
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $23.62 an hour for insulation workers, floor, ceiling, and wall (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-insulation-workers]]",
    },
    { type: "h2", text: "Materials list, line by line" },
    {
      type: "p",
      text: "BuildItCost has no attic-insulation recipe. This list uses HomeGuide's published bag counts and material prices.",
    },
    {
      type: "table",
      caption: "Published blown-in materials for 1,000 sq ft, HomeGuide, November 5, 2025",
      headers: ["Line", "Published cost"],
      rows: [
        ["R-49 bags per 1,000 sq ft", "24–26"],
        ["R-49 material", "$720–$1,000"],
        ["R-49 minimum thickness", "16.50 in"],
        ["1,000 sq ft blown-in attic, bags", "14–32"],
        ["1,000 sq ft blown-in attic, material", "$420–$1,300"],
        ["Bag of blow-in insulation", "$30–$40"],
        ["Cellulose material", "$1.20–$2.50 per sq ft"],
        ["Fiberglass material", "$0.30–$1.30 per sq ft"],
      ],
    },
    { type: "h2", text: "Top price drivers" },
    {
      type: "ul",
      items: [
        "Target R-value. HomeGuide prices R-30 at $660–$1,200 per 1,000 sq ft, R-49 at $1,100–$1,900, and R-60 at $1,400–$2,400. The Department of Energy range cited on that page is R-30 to R-60. [[homeguide-blown-in]]",
        "Removal of old insulation. HomeGuide prices removal at $1–$2 per sq ft, and replacement at $2–$6 per sq ft including removal. [[homeguide-attic-insulation]]",
        "Air sealing. HomeGuide prices attic air sealing at $350–$3,000. Some contractors include it; some do not. [[homeguide-attic-insulation]]",
      ],
    },
    { type: "h2", text: "Common extras contractors leave off quotes" },
    {
      type: "table",
      caption: "Published extras that an attic insulation quote may omit, HomeGuide",
      headers: ["Line", "Published cost"],
      rows: [
        ["Air sealing", "$350–$3,000"],
        ["Soffit baffles", "$2–$3 each"],
        ["Attic hatch insulation", "Unavailable as a separate published price"],
        ["Rebate or tax-credit paperwork", "Unavailable; 2026 federal credit status is not priced here"],
        ["Minimum project charge", "$1,500–$2,000 on some companies"],
      ],
    },
    {
      type: "p",
      text: "Ask each bidder to say in writing whether removal, air sealing, baffles, and the hatch are included. Compare a bid on the [[tool:quote-checker|quote checker]]. [[homeguide-attic-insulation]] [[homeguide-blown-in]]",
    },
    { type: "h2", text: "Put these in writing" },
    {
      type: "ul",
      items: [
        "The attic area, the starting R-value, and the target R-value. [[homeguide-blown-in]]",
        "The material, cellulose or fiberglass, and the bag count. [[homeguide-blown-in]]",
        "Whether air sealing, baffles, and hatch insulation are included. [[homeguide-attic-insulation]]",
        "Whether old insulation is removed, and the minimum charge. [[homeguide-attic-insulation]]",
      ],
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. This page does not invent a materials takeoff for attic insulation. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const addition = sampleJob({
  slug: "12x12-room-addition-cost",
  title: "12x12 room addition cost",
  description:
    "Sample job: a 12x12 room addition, 144 sq ft, with the materials list, labor split, price drivers, and the extras contractor quotes leave out.",
  dek: "One bump-out, priced line by line: a 12×12 ft single-story room, 144 sq ft, with framing, roof, a window, drywall, and a floor. The materials list, the labor split, the price drivers, and the extras quotes often leave out.",
  projectTypes: ["addition"],
  toolSlugs: ["lumber-calculator", "drywall-calculator"],
  related: ["permit-basics", "cost-to-drywall-a-12x12-room", "how-to-read-a-quote"],
  sources: ["homeguide-home-addition", "bls-oews-carpenters"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's January 8, 2024 home addition guide prices a 12×12 room addition at $18,000–$36,000, and a room addition at $125–$250 per sq ft. A bedroom of 120–140 sq ft is $125–$175 per sq ft, or $15,000–$25,000. A bump-out is $85–$200 per sq ft. This page takes one 12×12 addition and shows where the money goes. [[homeguide-home-addition]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "144 sq ft of new floor. The addition estimator's mid-range list includes framing, sheathing, siding, windows, a door, roofing, insulation, drywall, and LVP.",
        "The estimator's mid-range window count for this size is 3 windows, not the one window in the CSV plan. The list below uses the estimator count.",
        "HVAC extension and a foundation are named by HomeGuide as part of a room addition. The estimator's materials list is a rectangular shell and a basic interior; foundation design is not in that list.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with a 12×12 ft addition and an 8 ft wall already filled in. The mid-range AI-assisted planning estimate is $22,793.41–$32,873.41. The estimator has a ZIP field to adjust it for your area. The materials list for your own size is on [[hub:room-addition-cost|the room addition cost estimator]].",
    },
  ],
  splitIntro:
    "BuildItCost's addition estimate for a 12×12 ft room lists materials from the " + FILE + ", before sales tax, and a separate labor planning range. Adding the two gives a planning total. These are AI-assisted planning estimates, not quotes.",
  splitCaption: "BuildItCost addition estimate, 12×12 ft (144 sq ft), materials and labor, national",
  tiers: [
    [4465.1, 10080, 17280],
    [6953.41, 15840, 25920],
    [11199.31, 23040, 37440],
  ],
  splitAfter: [
    {
      type: "p",
      text: "At mid-range, materials are $6,953.41 and labor is $15,840–$25,920, so labor is 69%–79% of the combined total. The mid-range combined total, $22,793.41–$32,873.41, sits inside HomeGuide's $18,000–$36,000 for a 12×12 addition. The estimator list does not include the foundation, HVAC equipment, or design fees, so a full bid can sit higher. [[homeguide-home-addition]]",
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $29.12 an hour for carpenters (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-carpenters]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's addition materials recipe for a 12×12 ft room, priced from the " + FILE + ". Waste is included.",
  materialsCaption: "Materials for a 12×12 ft room addition. " + FILE + ".",
  materials: [
    ["Wall and plate lumber", "$380.16", "$501.60", "$712.80"],
    ["Wall sheathing: 14 sheets", "$252", "$336", "$588"],
    ["Housewrap: 1 roll", "$162", "$252", "$378"],
    ["Siding: 359.04 sq ft", "$1,220.74", "$1,867.01", "$2,800.51"],
    ["Windows: 3", "$855", "$1,380", "$2,460"],
    ["Exterior door: 1", "$280", "$520", "$980"],
    ["Roof sheathing: 6 sheets", "$108", "$144", "$252"],
    ["Roofing: 200 sq ft", "$230", "$350", "$580"],
    ["Insulation: 11 bags", "$308", "$572", "$858"],
    ["Drywall: 19 sheets", "$266", "$342", "$456"],
    ["Flooring: 168 sq ft", "$403.20", "$688.80", "$1,134"],
    ["Materials total", "$4,465.10", "$6,953.41", "$11,199.31"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Siding is the largest mid-range line, at $1,867.01. HomeGuide prices a slab foundation for an addition at $2,400–$10,500, house plans at $1,200–$5,000, and building permits at $500–$2,000. Those lines are not in the estimator list. Count framing with the [[tool:lumber-calculator|lumber calculator]] and board with the [[tool:drywall-calculator|drywall calculator]]. [[homeguide-home-addition]]",
    },
  ],
  drivers: [
    "Foundation type. HomeGuide prices an addition foundation at $2,400–$10,500, excavation at $1,500–$5,000, and grading at $1,000–$5,000. [[homeguide-home-addition]]",
    "Roof tie-in complexity. HomeGuide lists foundation and framing, then a roof, as steps in a room addition. A tie-in that changes the existing roof is not given a separate national price on that page. [[homeguide-home-addition]]",
    "HVAC and electrical. HomeGuide lists extending electrical and adding HVAC as steps. A bedroom addition is cheaper per sq ft than a kitchen or bath because it usually needs no plumbing. [[homeguide-home-addition]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a room-addition quote, HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["House plans", "$1,200–$5,000"],
    ["Land survey", "$400–$1,800"],
    ["Excavation", "$1,500–$5,000"],
    ["Foundation", "$2,400–$10,500"],
    ["Building permits", "$500–$2,000"],
    ["Impact fees", "Named; no national fee printed"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Ask each bidder to say in writing whether design, the permit, impact fees, and matching siding and roofing are included. Compare a bid on the [[tool:quote-checker|quote checker]]. Permit basics are on [[guide:permit-basics]]. [[homeguide-home-addition]]",
    },
  ],
  writing: [
    "The size, and whether the job is a new room or a bump-out. [[homeguide-home-addition]]",
    "The foundation type, and whether excavation is included. [[homeguide-home-addition]]",
    "Whether HVAC, electrical, and the permit are included. [[homeguide-home-addition]]",
    "The price for your own size is on [[hub:room-addition-cost|the room addition cost estimator]].",
  ],
  faq: [
    {
      question: "How much does a 12x12 room addition cost?",
      answer:
        "HomeGuide's January 8, 2024 home addition guide prices a 12×12 room addition at $18,000–$36,000. BuildItCost's mid-range estimate for this sample, materials plus its labor planning range, is $22,793.41–$32,873.41, without the foundation or HVAC equipment. [[homeguide-home-addition]]",
    },
    {
      question: "Is a bump-out cheaper than a room addition?",
      answer:
        "On HomeGuide's type table, a bump-out is $85–$200 per sq ft and a room addition is $125–$250. The 12×12 size row is the room-addition figure. [[homeguide-home-addition]]",
    },
    {
      question: "What does a room addition quote often leave out?",
      answer:
        "Design, the permit, impact fees, and matching the existing siding and roof. HomeGuide prices house plans at $1,200–$5,000 and permits at $500–$2,000. [[homeguide-home-addition]]",
    },
  ],
})

const tile = sampleJob({
  slug: "500-sq-ft-tile-floor-cost",
  title: "500 sq ft tile floor cost",
  description:
    "Sample job: 500 sq ft of ceramic floor tile, with the materials list, installed range, price drivers, and the extras contractor quotes leave out.",
  dek: "One floor, priced line by line: 500 sq ft of ceramic tile for a kitchen and hall, with thinset, grout, and trim. The materials list, the installed range, the price drivers, and the extras quotes often leave out.",
  projectTypes: ["flooring"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["lvp-vs-laminate-vs-hardwood", "1000-sq-ft-lvp-flooring-cost", "what-to-look-for-in-a-flooring-quote"],
  sources: ["homeguide-tile-floor", "homeguide-flooring", "bls-oews-tile-setters"],
  intro: [
    {
      type: "p",
      text: "HomeGuide's August 12, 2025 tile floor guide prices ceramic at $12–$40 per sq ft installed. Multiplying 500 sq ft by $12–$40 is $6,000–$20,000. Porcelain on the same page is $15–$50 per sq ft installed. Those products are arithmetic on the published rates. This page takes one 500 sq ft ceramic floor and shows where the money goes. Count boxes with the [[tool:tile-flooring-calculator|tile flooring calculator]]. [[homeguide-tile-floor]]",
    },
  ],
  answerHeading: "What this sample job includes",
  answer: [
    {
      type: "ul",
      items: [
        "500 sq ft of floor, entered as 20×25 ft. The estimator orders 570 sq ft of tile in 38 boxes.",
        "Thinset, grout, transitions, fasteners, baseboard, and shoe molding.",
        "The CSV plan named 12×24 tile and an uncoupling membrane or backer. The estimator recipe prices tile, thinset, and grout; a membrane is not a separate line in that recipe.",
      ],
    },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the flooring installation estimator with 500 sq ft and ceramic already filled in. The national estimate for that load, with no removal, is $6,000–$20,000. The estimator leaves that ceramic price at the national figure, because the source does not publish a labor share for ceramic.",
    },
  ],
  splitIntro:
    "The flooring estimator prices 500 sq ft of ceramic from HomeGuide's tile-floor guide at $12–$40 per sq ft installed, $6,000–$20,000 for 500 sq ft. That page does not publish a materials and labor split for ceramic, so the estimator shows the installed range only. Porcelain stays a selectable option at $15–$50 per sq ft installed. BuildItCost's own materials list for the same floor, from the " + FILE + ", is in the next section.",
  splitCaption: "Flooring estimator, 500 sq ft of ceramic, national.",
  splitRowNames: ["Ceramic, no removal", "Ceramic, old tile removed", "Porcelain, no removal"],
  splitHeaders: ["Scenario", "Materials", "Labor range", "Installed total", "Labor share of the total"],
  splitRows: [
    ["Ceramic, no removal", "Not split on that page", "Not split on that page", "$6,000–$20,000", "Not split on that page"],
    ["Ceramic, old tile removed", "Not split on that page", "Removal $1,000–$3,500", "$7,000–$23,500", "Not split on that page"],
    ["Porcelain, no removal", "$1,500–$10,000", "$6,000–$15,000", "$7,500–$25,000", "80%–60%"],
  ],
  tiers: [
    [0, 6000, 20000],
    [0, 7000, 23500],
    [1500, 6000, 15000],
  ],
  splitAfter: [
    {
      type: "p",
      text: "The first row is the estimator with no removal: the installed total is $6,000–$20,000. The second adds tile removal at $2–$7 per sq ft, so the installed total is $7,000–$23,500. The third row is porcelain, which the estimator still offers: materials $1,500–$10,000 and labor $6,000–$15,000, for an installed total of $7,500–$25,000. HomeGuide prices floor-tile labor from $5 to over $20 on the tile floor guide. [[homeguide-tile-floor]]",
    },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $26.77 an hour for tile and stone setters (May 2025). That is a wage, not a contractor billing rate. [[bls-oews-tile-setters]]",
    },
  ],
  materialsIntro:
    "This is BuildItCost's flooring materials recipe for 500 sq ft with tile chosen, priced from the " + FILE + ". Waste is included, and boxes are rounded up.",
  materialsCaption: "Materials for 500 sq ft of tile. " + FILE + ".",
  materials: [
    ["Tile: 570 sq ft, 38 boxes (ceramic / porcelain / large-format)", "$1,852.50", "$4,560", "$9,120"],
    ["Thinset: 13 bags", "$208", "$286", "$442"],
    ["Grout: 7 bags", "$126", "$196", "$434"],
    ["Transitions: 2", "$24", "$56", "$110"],
    ["Fasteners or spacers: 3 boxes", "$54", "$96", "$144"],
    ["Baseboard: 112 lin ft", "$128.80", "$235.20", "$492.80"],
    ["Shoe molding: 104 lin ft", "$57.20", "$98.80", "$187.20"],
    ["Materials total", "$2,450.50", "$5,528", "$10,930"],
  ],
  materialsAfter: [
    {
      type: "p",
      text: "Tile is the largest mid-range line, at $4,560. HomeGuide prices ceramic at $12–$40 per sq ft installed. Count boxes, thinset, and grout for your own floor in the [[tool:tile-flooring-calculator|tile flooring calculator]]. [[homeguide-tile-floor]]",
    },
  ],
  drivers: [
    "Tile size and material. HomeGuide prices ceramic at $12–$40 per sq ft installed and porcelain at $15–$50. Large-format or stone-look tile is the premium line in the price file. [[homeguide-tile-floor]]",
    "Subfloor prep. HomeGuide prices replacing a subfloor at $2.20–$4.75 per sq ft. [[homeguide-tile-floor]]",
    "Layout pattern. HomeGuide says intricate patterns, mosaics, and diagonal layouts increase labor time. Square tiles are the easier layout. [[homeguide-tile-floor]]",
  ],
  omissionsCaption: "Published prices for lines that may or may not be in a tile quote, HomeGuide",
  omissionsHeaders: ["Line", "Published cost"],
  omissions: [
    ["Old tile removal", "$2–$7 per sq ft"],
    ["Subfloor replacement", "$2.20–$4.75 per sq ft"],
    ["Minimum fee for a small job", "Named; no dollar amount printed"],
    ["Uncoupling membrane or mortar bed", "Named as costing more than thinset; no separate price"],
    ["Baseboard and transitions", "In the estimator list; often missing from a tile-only bid"],
  ],
  omissionsAfter: [
    {
      type: "p",
      text: "Ask each bidder to say in writing whether old-floor demo, baseboard, transitions, and appliance moves are included. Appliance moves are not given a published price on the tile floor page, so that figure is unavailable. Compare a bid on the [[tool:quote-checker|quote checker]]. What a flooring bid should itemize is on [[guide:what-to-look-for-in-a-flooring-quote]]. [[homeguide-tile-floor]]",
    },
  ],
  writing: [
    "The area, the tile material, and the tile size. [[homeguide-tile-floor]]",
    "The layout, and whether a membrane or mortar bed is included. [[homeguide-tile-floor]]",
    "Whether removal, subfloor repair, and trim are included. [[homeguide-tile-floor]]",
    "The price for your own floor is on [[hub:flooring-cost|the flooring installation cost estimator]].",
  ],
  faq: [
    {
      question: "How much does it cost to tile 500 sq ft?",
      answer:
        "HomeGuide prices ceramic tile at $12–$40 per sq ft installed, which is $6,000–$20,000 for 500 sq ft. The flooring estimator for 500 sq ft of ceramic with no removal is $6,000–$20,000. Porcelain remains a separate option at $15–$50 per sq ft installed. [[homeguide-tile-floor]]",
    },
    {
      question: "How much tile do I need for 500 sq ft?",
      answer:
        "BuildItCost's recipe orders 570 sq ft in 38 boxes for 500 sq ft of floor. Count your own area in the tile flooring calculator.",
    },
    {
      question: "What does a tile quote often leave out?",
      answer:
        "Old floor demo, subfloor repair, baseboard, and transitions. HomeGuide prices tile removal at $2–$7 per sq ft. [[homeguide-tile-floor]]",
    },
  ],
})

const electricalQuote: GuideDef = {
  slug: "what-to-look-for-in-an-electrical-quote",
  title: "What to look for in an electrical quote",
  description:
    "What an electrical quote should itemize: panel, circuits, devices, permit, and inspection, with published ranges, red flags, and questions to ask.",
  dek: "An electrical quote is only comparable when it names the panel, the circuits, the devices, and the permit. This page lists the lines a bid should show, the published price bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["addition"],
  toolSlugs: [],
  related: ["200-amp-panel-upgrade-cost", "how-to-read-a-quote", "permit-basics", "what-to-look-for-in-an-hvac-quote"],
  sources: ["homeguide-electrical-panel", "homeguide-electrical-pricing", "bls-oews-electricians"],
  faq: [
    {
      question: "What should be included in an electrical estimate?",
      answer:
        "The panel or circuit work, the breaker types, devices, the permit, and the inspection. HomeGuide says a panel upgrade should not skip the permit. A lump-sum \"misc wiring\" line hides which of those are included. [[homeguide-electrical-panel]]",
    },
    {
      question: "How much does an electrician cost per hour?",
      answer:
        "HomeGuide's February 11, 2026 electrical pricing guide lists electricians at $40–$100 per hour, with a call-out fee of $75–$125. The panel guide lists $40–$100 per hour and a first hour of $75–$120. [[homeguide-electrical-pricing]] [[homeguide-electrical-panel]]",
    },
    {
      question: "How do I compare two electrical quotes?",
      answer:
        "Put the lines side by side and check that both name the same panel, circuit count, and AFCI or GFCI spec. Then enter each total on the quote checker. The general method is on the how-to-read-a-quote guide.",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices a 100-to-200 amp panel upgrade at $1,300–$1,600 and a new 200-amp panel at $1,800–$2,500. A quote that gives one lump sum hides which of those, and which extras, are included. One panel job priced from those ranges is on [[guide:200-amp-panel-upgrade-cost]]. [[homeguide-electrical-panel]]",
    },
    { type: "h2", text: "Lines an electrical quote should show" },
    {
      type: "table",
      caption: "Electrical quote lines and published prices, HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Panel", "Amperage, and upgrade versus new panel", "100 to 200 amp upgrade $1,300–$1,600"],
        ["Breakers", "Count, and which are AFCI or GFCI", "AFCI/GFCI circuit installed $130–$180"],
        ["Devices", "Outlets, switches, and fixtures as their own lines", "Outlet $120–$165; switch $150–$250"],
        ["Wiring", "Linear feet, or a named circuit", "$6–$8 per ft"],
        ["Permit and inspection", "Who pulls it, and the fee", "Required; fee is local"],
        ["Meter or panel move", "Included, or its own line", "Meter $200–$500; move $1,000–$4,000"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide's February 11, 2026 pricing guide lists an outlet at $120–$150 for a GFCI replacement and $140–$165 for a new conventional outlet, and a panel upgrade at $1,100–$2,500. [[homeguide-electrical-pricing]]",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No permit line. HomeGuide says never to upgrade a panel without a permit. [[homeguide-electrical-panel]]",
        "A lump-sum \"misc wiring\" line, so two bids cannot be matched.",
        "No AFCI or GFCI spec where those devices are required. [[homeguide-electrical-panel]]",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask the electrician" },
    {
      type: "ul",
      items: [
        "Is the job a panel upgrade, a new panel, or new circuits only? [[homeguide-electrical-panel]]",
        "Which breakers are AFCI or GFCI, and are they in the price? [[homeguide-electrical-panel]]",
        "Who pulls the permit, and is the inspection included? [[homeguide-electrical-panel]]",
        "Are drywall patch, utility fees, and a meter change included? [[homeguide-electrical-panel]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide prices electricians at $40–$100 per hour. The Bureau of Labor Statistics' national median wage is $30.38 an hour for electricians (May 2025). That is a wage, not a billing rate. [[homeguide-electrical-pricing]] [[bls-oews-electricians]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the electrical bid on the [[tool:quote-checker|quote checker]]. Then compare the panel lines with [[guide:200-amp-panel-upgrade-cost]]. The general method is on [[guide:how-to-read-a-quote]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote. This page does not invent contractor names or sample bids.",
    },
  ],
}

const plumbingQuote: GuideDef = {
  slug: "what-to-look-for-in-a-plumbing-quote",
  title: "What to look for in a plumbing quote",
  description:
    "What a plumbing quote should itemize: fixtures, pipe, venting, permit, and haul-away, with published rates, red flags, and questions to ask.",
  dek: "A plumbing quote is only comparable when it names the fixtures, the pipe, the permit, and the haul-away. This page uses a water heater swap and a bathroom rough-in as the sample scope, with published rates and red flags.",
  updated: UPDATED,
  projectTypes: ["bathroom", "vanity"],
  toolSlugs: [],
  related: ["water-heater-replacement-cost", "cost-to-add-a-bathroom-in-basement", "what-to-look-for-in-a-bathroom-remodel-quote", "how-to-read-a-quote"],
  sources: ["homeguide-plumber-cost", "homeguide-water-heater", "bls-oews-plumbers"],
  faq: [
    {
      question: "What should be included in a plumbing estimate?",
      answer:
        "The fixtures, the pipe material, venting, the permit, and haul-away of the old equipment. HomeGuide says a permit is typically needed when walls are opened or plumbing is changed. [[homeguide-plumber-cost]]",
    },
    {
      question: "How much does a plumber cost per hour?",
      answer:
        "HomeGuide's plumber cost guide, September 25, 2023, lists plumbers at $45–$150 per hour, with a service call of $50–$200. A master plumber is $100–$200 per hour. [[homeguide-plumber-cost]]",
    },
    {
      question: "Is a flat-rate plumbing quote better than time and materials?",
      answer:
        "HomeGuide says flat rates for smaller repairs are $75–$250, and bigger jobs such as a water heater or sump pump are $500–$800. A flat rate can cost less if the job runs long; a time-and-materials bid needs the hourly rate and the estimated hours in writing. [[homeguide-plumber-cost]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices a standard 40 to 50 gallon water heater at $600–$3,100 installed, and a plumber at $45–$150 per hour. A quote that gives one lump sum hides which fixtures, pipe, and permit lines are included. Water heater ranges are on [[guide:water-heater-replacement-cost]]. [[homeguide-water-heater]] [[homeguide-plumber-cost]]",
    },
    { type: "h2", text: "Lines a plumbing quote should show" },
    {
      type: "table",
      caption: "Plumbing quote lines and published prices, HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Water heater swap", "Tank size, fuel, and haul-away", "40–50 gal tank installed $600–$3,100"],
        ["Toilet", "Supply, wax ring, and haul-away", "Installation $250–$750"],
        ["Faucet", "The fixture, or an allowance", "Installation $120–$300"],
        ["New pipe", "PEX or copper, and the run", "New plumbing pipes $2,280–$5,120"],
        ["Permit", "Who pulls it", "$30–$500"],
        ["Service call", "Whether it is credited to the job", "$50–$200"],
      ],
    },
    {
      type: "p",
      text: "HomeGuide's plumber price list includes water heater installation at $600–$1,800 and tankless installation at $800–$3,500. Those figures sit beside the water heater guide's installed ranges; the pages use different scopes, so both stay labeled. A basement bathroom sample is on [[guide:cost-to-add-a-bathroom-in-basement]]. [[homeguide-plumber-cost]] [[homeguide-water-heater]]",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No pipe material named, so PEX and copper bids cannot be matched.",
        "No permit line when walls will be opened. [[homeguide-plumber-cost]]",
        "Haul-away of the old water heater left out.",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask the plumber" },
    {
      type: "ul",
      items: [
        "Is the price flat-rate or time and materials, and what is the hourly rate? [[homeguide-plumber-cost]]",
        "Does the quote include the permit, the inspection, and haul-away? [[homeguide-plumber-cost]]",
        "Is the pipe PEX or copper, and is venting included?",
        "Are fixture allowances named, or is the homeowner supplying fixtures? [[homeguide-plumber-cost]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide prices plumbers at $45–$150 per hour. The Bureau of Labor Statistics' national median wage is $30.67 an hour for plumbers, pipefitters, and steamfitters (May 2025). That is a wage, not a billing rate. [[homeguide-plumber-cost]] [[bls-oews-plumbers]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the plumbing bid on the [[tool:quote-checker|quote checker]]. Then compare the water heater lines with [[guide:water-heater-replacement-cost]] and the bathroom lines with [[guide:what-to-look-for-in-a-bathroom-remodel-quote]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote. This page does not invent contractor names or sample bids.",
    },
  ],
}

const drywallQuote: GuideDef = {
  slug: "what-to-look-for-in-a-drywall-quote",
  title: "What to look for in a drywall quote",
  description:
    "What a drywall quote should itemize: sheet count, finish level, texture, corner bead, and haul-away, with published ranges, red flags, and questions.",
  dek: "A drywall quote is only comparable when it names the sheet count, the finish level, and whether hang, tape, and finish are all in the price. This page lists the lines a bid should show, the published bands, and the red flags.",
  updated: UPDATED,
  projectTypes: ["drywall"],
  toolSlugs: ["drywall-calculator"],
  related: ["drywall-cost-and-quantities", "cost-to-drywall-a-12x12-room", "how-to-read-a-quote"],
  sources: ["homeguide-drywall", "bls-oews-drywall-installers"],
  faq: [
    {
      question: "What should be included in a drywall estimate?",
      answer:
        "The square feet or sheet count, the finish level, texture, corner bead, and haul-away. HomeGuide prices hang, tape, and finish together, and hang-only as a lower band. A bid that does not say which one it is cannot be compared. [[homeguide-drywall]]",
    },
    {
      question: "How much does drywall cost per square foot?",
      answer:
        "HomeGuide's September 8, 2025 drywall guide prices drywall at $1.50–$3.50 per sq ft of wall surface, or $30–$70 per sheet hung, taped, and finished. Finish level 4 is $1.70–$3.20 and level 5 is $1.75–$3.50. [[homeguide-drywall]]",
    },
    {
      question: "How do I compare two drywall quotes?",
      answer:
        "Check that both count the same area, the same finish level, and whether texture and haul-away are included. Then enter each total on the quote checker. Count sheets in the drywall calculator.",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices drywall at $1.50–$3.50 per sq ft, and a 12×12 bedroom at $580–$1,800. A quote that prices \"per sheet\" on one bid and \"per sq ft\" on another cannot be compared until both use the same unit. Installed ranges by room are on [[guide:drywall-cost-and-quantities]]. One room priced line by line is on [[guide:cost-to-drywall-a-12x12-room]]. [[homeguide-drywall]]",
    },
    { type: "h2", text: "Lines a drywall quote should show" },
    {
      type: "table",
      caption: "Drywall quote lines and published prices, HomeGuide, September 8, 2025",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Hang, tape, and finish", "Square feet or sheets, and the finish level", "$1.50–$3.50 per sq ft"],
        ["Hang only", "Whether tape and finish are extra", "$0.85–$1.90 per sq ft"],
        ["Level 3", "Medium to heavy texture", "$1.50–$2.75 per sq ft"],
        ["Level 4", "Light texture or flat paint", "$1.70–$3.20 per sq ft"],
        ["Level 5", "Smooth finish", "$1.75–$3.50 per sq ft"],
        ["Texture", "Included, or its own line", "$0.80–$2.00 per sq ft"],
        ["Haul-away", "Included with replacement, or extra", "Replacement $2.00–$6.00 per sq ft"],
      ],
    },
    {
      type: "p",
      text: "Count sheets in the [[tool:drywall-calculator|drywall calculator]]. HomeGuide says 10–12 sheets for the walls of a 12×12 bedroom, and 12–18 including the ceiling. [[homeguide-drywall]]",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "Per-sheet on one bid and per-square-foot on another, with no conversion.",
        "Hang priced, with tape and finish left as a later extra. [[homeguide-drywall]]",
        "No finish level named.",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask the drywall contractor" },
    {
      type: "ul",
      items: [
        "Is the price hang-only, or hang, tape, and finish? [[homeguide-drywall]]",
        "What finish level is included? [[homeguide-drywall]]",
        "Are texture, corner bead, and haul-away included? [[homeguide-drywall]]",
        "Is the ceiling included, and how many sheets are in the count? [[homeguide-drywall]]",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "HomeGuide says labor is 65%–75% of a drywall total. The Bureau of Labor Statistics' national median wage is $28.33 an hour for drywall and ceiling tile installers (May 2025). That is a wage, not a billing rate. [[homeguide-drywall]] [[bls-oews-drywall-installers]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the drywall bid on the [[tool:quote-checker|quote checker]]. Then check the sheet count in the [[tool:drywall-calculator|drywall calculator]] and compare the room with [[guide:cost-to-drywall-a-12x12-room]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote. This page does not invent contractor names or sample bids.",
    },
  ],
}

const flooringQuote: GuideDef = {
  slug: "what-to-look-for-in-a-flooring-quote",
  title: "What to look for in a flooring quote",
  description:
    "What a flooring quote should itemize: material, waste, underlayment, prep, transitions, and haul-away, with published ranges, red flags, and questions.",
  dek: "A flooring quote is only comparable when it names the material, the waste, the prep, and the haul-away. This page lists LVP, carpet, and tile lines, the published bands, the red flags, and how to check a live bid.",
  updated: UPDATED,
  projectTypes: ["flooring"],
  toolSlugs: ["tile-flooring-calculator"],
  related: ["lvp-vs-laminate-vs-hardwood", "1000-sq-ft-lvp-flooring-cost", "cost-to-carpet-a-12x12-room", "500-sq-ft-tile-floor-cost"],
  sources: ["homeguide-flooring", "homeguide-carpet", "homeguide-tile-floor", "homeguide-lvp", "bls-oews-floor-layers", "bls-oews-carpet-installers"],
  faq: [
    {
      question: "What should be included in a flooring estimate?",
      answer:
        "The material per sq ft, the waste percent, underlayment or pad, subfloor prep, transitions, baseboard, furniture moving, and disposal. HomeGuide prices those extras separately from the installed floor. [[homeguide-flooring]] [[homeguide-carpet]]",
    },
    {
      question: "How much does flooring cost per square foot?",
      answer:
        "HomeGuide's February 5, 2026 flooring guide prices carpet at $2–$8 per sq ft installed, LVP at $4–$16, and tile at $10–$50 on the flooring page. The tile floor guide prices tile at $12–$50. [[homeguide-flooring]] [[homeguide-tile-floor]]",
    },
    {
      question: "How do I compare two flooring quotes?",
      answer:
        "Check that both count the same area, material, waste, and removal. Then enter each total on the quote checker. One LVP floor is on the 1,000 sq ft LVP sample job.",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide prices carpet at $2–$8 per sq ft installed, LVP at $4–$16, and tile at $12–$50 on the tile floor guide. A quote that gives one lump sum hides waste, prep, and haul-away. How the materials compare is on [[guide:lvp-vs-laminate-vs-hardwood]]. [[homeguide-flooring]] [[homeguide-carpet]] [[homeguide-tile-floor]]",
    },
    { type: "h2", text: "Lines a flooring quote should show" },
    {
      type: "table",
      caption: "Flooring quote lines and published prices, HomeGuide",
      headers: ["Line", "What the quote should say", "Published cost"],
      rows: [
        ["Carpet, installed", "Grade, pad, and area", "$2–$8 per sq ft"],
        ["LVP, installed", "Wear layer and area", "$4–$16 per sq ft"],
        ["Tile, installed", "Ceramic or porcelain, and area", "$12–$50 per sq ft"],
        ["Carpet removal", "Included, or its own line", "$0.70–$1.60 per sq ft"],
        ["Tile removal", "Included, or its own line", "$2–$7 per sq ft"],
        ["Subfloor replacement", "Included, or its own line", "$2.20–$4.75 per sq ft"],
        ["Underlayment", "Included, or its own line", "$0.50–$3.50 per sq ft installed"],
      ],
    },
    {
      type: "p",
      text: "Count boxes with the [[tool:tile-flooring-calculator|tile and flooring calculator]]. One carpet room is on [[guide:cost-to-carpet-a-12x12-room]]. One tile floor is on [[guide:500-sq-ft-tile-floor-cost]]. [[homeguide-lvp]]",
    },
    { type: "h2", text: "Red flags" },
    {
      type: "ul",
      items: [
        "No waste percent, so two material quantities cannot be matched.",
        "Removal and haul-away left out when an old floor is still down. [[homeguide-carpet]] [[homeguide-tile-floor]]",
        "Furniture moving omitted. HomeGuide prices carpet furniture moving at $25–$75 per room. [[homeguide-carpet]]",
        "A payment schedule that asks for the full price before the work is done. [[guide:how-to-read-a-quote]]",
      ],
    },
    { type: "h2", text: "Questions to ask the flooring installer" },
    {
      type: "ul",
      items: [
        "What waste percent is in the material count?",
        "Does the quote include removal, haul-away, and furniture moving? [[homeguide-carpet]]",
        "Is subfloor repair included, and at what rate? [[homeguide-tile-floor]]",
        "Are transitions and baseboard included?",
      ],
    },
    { type: "h2", text: "Labor" },
    {
      type: "p",
      text: "The Bureau of Labor Statistics' national median wage is $27.15 an hour for floor layers, except carpet, wood, and hard tiles, and $24.20 for carpet installers (May 2025). Those are wages, not billing rates. [[bls-oews-floor-layers]] [[bls-oews-carpet-installers]]",
    },
    { type: "h2", text: "Check a live bid" },
    {
      type: "p",
      text: "Enter the total on the flooring bid on the [[tool:quote-checker|quote checker]]. Then compare the lines with [[guide:1000-sq-ft-lvp-flooring-cost]] and [[hub:flooring-cost|the flooring installation cost estimator]].",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote. This page does not invent contractor names or sample bids.",
    },
  ],
}

const quartzGranite: GuideDef = {
  slug: "quartz-vs-granite-cost",
  title: "Quartz vs granite cost",
  description:
    "Quartz vs granite installed cost per sq ft, with a 40 sq ft kitchen example, fabrication extras, sealing, resale, and a countertop estimator link.",
  dek: "Quartz and granite, side by side: installed cost per sq ft, a 40 sq ft kitchen, fabrication extras, sealing, and resale. The Load button opens the countertop estimator with quartz preloaded; granite is not a variant in that estimator.",
  updated: UPDATED,
  projectTypes: ["counters"],
  toolSlugs: ["countertop-calculator"],
  related: ["countertop-cost-by-material", "plan-a-countertop-swap", "kitchen-remodel-cost-breakdown"],
  sources: ["homeguide-quartz-vs-granite", "homeguide-countertops", "homeguide-quartz"],
  faq: [
    {
      question: "Is quartz or granite more expensive?",
      answer:
        "HomeGuide's January 3, 2024 comparison prices quartz at $50–$200 per sq ft installed and granite at $80–$150. The ranges overlap. Quartz can cost more at the high end; granite needs sealing. For 40 sq ft, those rates are $2,000–$8,000 for quartz and $3,200–$6,000 for granite. [[homeguide-quartz-vs-granite]]",
    },
    {
      question: "How much do quartz and granite cost for a 40 sq ft kitchen?",
      answer:
        "HomeGuide's comparison table prices a 30–40 sq ft kitchen at $1,500–$8,000 for quartz and $2,400–$6,000 for granite. Multiplying 40 sq ft by the per-foot rates gives $2,000–$8,000 and $3,200–$6,000. [[homeguide-quartz-vs-granite]]",
    },
    {
      question: "Does granite need sealing?",
      answer:
        "Yes. HomeGuide says granite is porous and needs sealing at installation and about once a year. Quartz is non-porous and does not need sealing. [[homeguide-quartz-vs-granite]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "HomeGuide's January 3, 2024 quartz versus granite guide prices quartz at $50–$200 per sq ft installed and granite at $80–$150. A 30–40 sq ft kitchen is $1,500–$8,000 for quartz and $2,400–$6,000 for granite. Installed prices by material are also on [[guide:countertop-cost-by-material]]. [[homeguide-quartz-vs-granite]]",
    },
    { type: "h2", text: "Installed cost per sq ft" },
    {
      type: "table",
      caption: "Quartz and granite installed cost, HomeGuide, January 3, 2024",
      headers: ["Material", "Installed cost per sq ft", "30–40 sq ft kitchen"],
      rows: [
        ["Quartz", "$50–$200", "$1,500–$8,000"],
        ["Granite", "$80–$150", "$2,400–$6,000"],
        ["40 sq ft quartz, arithmetic", "$50–$200", "$2,000–$8,000"],
        ["40 sq ft granite, arithmetic", "$80–$150", "$3,200–$6,000"],
      ],
    },
    {
      type: "p",
      text: "The 40 sq ft rows are arithmetic on the published per-foot rates. HomeGuide's kitchen table is labeled 30–40 sq ft, not exactly 40. [[homeguide-quartz-vs-granite]]",
    },
    { type: "h2", text: "Fabrication, edge, and cutouts" },
    {
      type: "p",
      text: "HomeGuide says fabricators typically bundle materials, fabrication, delivery, and installation, and that customized finishes, edge styles, and corner treatments add to the price. A separate national price for an edge upgrade or a sink cutout is not printed on the comparison page, so those extras are unavailable here. Ask each bidder to name the edge and the cutouts. Count a run in the [[tool:countertop-calculator|countertop calculator]]. [[homeguide-quartz-vs-granite]]",
    },
    { type: "h2", text: "Durability, sealing, and resale" },
    {
      type: "ul",
      items: [
        "Quartz is non-porous and does not need sealing. Granite needs sealing at installation and about once a year. [[homeguide-quartz-vs-granite]]",
        "HomeGuide says quartz resists scratches, stains, and heat better than granite, and granite is less likely to chip or crack. [[homeguide-quartz-vs-granite]]",
        "HomeGuide says both materials add value to a home. A resale percentage is not printed on the comparison page, so that figure is unavailable. [[homeguide-quartz-vs-granite]]",
      ],
    },
    { type: "h2", text: "Load the estimator" },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with a 12×14 ft kitchen and the quartz option already filled in. That kitchen prices 46.2 sq ft of top. The mid-range AI-assisted planning estimate is $5,503.03–$6,149.83. The countertop estimator has quartz, laminate, and butcher block; it has no granite variant. Granite prices on this page come from HomeGuide. The estimator has a ZIP field to adjust it for your area.",
    },
    {
      type: "note",
      text: "Ranges marked as published are copied from the named source. Any figure BuildItCost calculates, including the estimator total, is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

const deckPermit: GuideDef = {
  slug: "deck-permit-guide",
  title: "Deck permit guide",
  description:
    "When a deck needs a permit: 2021 IRC R105.2 and R507, two city fee examples, inspections, and what happens if you skip a required deck permit.",
  dek: "A deck permit is a local rule on top of the model code. This page quotes the 2021 IRC exemption and R507, two city fee schedules, and the questions to ask your building department. Local rules vary.",
  updated: UPDATED,
  projectTypes: ["deck"],
  toolSlugs: ["deck-board-calculator", "stair-calculator"],
  related: ["permit-basics", "12x16-deck-cost", "what-to-look-for-in-a-deck-quote", "wood-vs-composite-deck"],
  sources: ["irc-r105-2-icc", "irc-r507-icc", "lockport-permit-fees", "sunprairie-fees", "homeguide-deck"],
  faq: [
    {
      question: "Do I need a permit to build a deck?",
      answer:
        "Often yes. The 2021 IRC, section R105.2, exempts decks only when all of these are true: the deck does not exceed 200 sq ft, is not more than 30 inches above grade at any point, is not attached to a dwelling, and does not serve the exit door required by R311.4. Your city may amend that list. [[irc-r105-2-icc]]",
    },
    {
      question: "How much is a deck permit?",
      answer:
        "Fees are local. Lockport, Illinois charges $75 for a deck of 144 sq ft or less and $100 for a larger deck. Sun Prairie, Wisconsin charges $150 for a deck permit, plus zoning, plan review, aerial imaging, and erosion-control fees, and $25 for plan review of a residential deck. [[lockport-permit-fees]] [[sunprairie-fees]]",
    },
    {
      question: "What does IRC R507 cover?",
      answer:
        "R507.1 says wood-framed decks shall be in accordance with section R507, and that decks shall be designed for the live load in R301.5 or the ground snow load, whichever is greater. Footings, joist spans, and decking are in the same section. [[irc-r507-icc]]",
    },
  ],
  blocks: [
    {
      type: "p",
      text: "The 2021 International Residential Code, section R105.2, lists work that does not need a permit. Item 10 is: \"Decks not exceeding 200 square feet (18.58 m2) in area, that are not more than 30 inches (762 mm) above grade at any point, are not attached to a dwelling and do not serve the exit door required by Section R311.4.\" A deck that fails any one of those tests is not exempt under that sentence. Your city adopts and may amend the model code. [[irc-r105-2-icc]]",
    },
    { type: "h2", text: "What IRC R507 requires" },
    {
      type: "p",
      text: "R507.1 says: \"Wood-framed decks shall be in accordance with this section. Decks shall be designed for the live load required in Section R301.5 or the ground snow load indicated in Table R301.2, whichever is greater.\" R507 covers materials, footings, joist spans, and decking. A permit exemption does not waive those construction rules. [[irc-r507-icc]]",
    },
    {
      type: "p",
      text: "R507.3 says decks shall be supported on concrete footings or other approved structural systems. It lists exceptions for some free-standing decks, including a free-standing deck of not more than 200 sq ft whose walking surface is not more than 20 inches above grade at any point within 36 inches of the edge, when joists bear on precast pier blocks. Those are footing exceptions, not a second permit rule. [[irc-r507-icc]]",
    },
    { type: "h2", text: "Two city fee schedules" },
    {
      type: "table",
      caption: "Public municipal deck permit fees. Each city sets its own schedule.",
      headers: ["City", "What the schedule says", "Source"],
      rows: [
        ["Lockport, Illinois", "Deck, 144 sq ft or less: $75. Deck greater than 144 sq ft: $100. Other fees may apply.", "Lockport permit fees"],
        ["Sun Prairie, Wisconsin", "Deck permit $150, plus zoning, plan review, aerial imaging, and erosion control fees. Plan review for a residential deck: $25.", "Sun Prairie fee schedules"],
      ],
    },
    {
      type: "p",
      text: "Those two cities are examples, not a national fee. HomeGuide's deck guide is a cost site, not a building department. Ask your city for the current fee. [[lockport-permit-fees]] [[sunprairie-fees]] [[homeguide-deck]]",
    },
    { type: "h2", text: "Inspections" },
    {
      type: "ul",
      items: [
        "A permit usually comes with inspections. The IRC footing, ledger, and guard rules in R507 are typical inspection points. [[irc-r507-icc]]",
        "Sun Prairie lists plan review for residential decks as its own fee. [[sunprairie-fees]]",
        "Lockport notes that plan review fees and other items may apply on top of the deck fee. [[lockport-permit-fees]]",
      ],
    },
    { type: "h2", text: "What happens without a permit" },
    {
      type: "p",
      text: "Sun Prairie's fee schedule says a delinquent permit penalty equal to the permit fee applies when work starts before the permit is obtained. Other cities use different penalties. Skipping a required permit can also leave the work uninspected. Ask the building department before you build. [[sunprairie-fees]]",
    },
    { type: "h2", text: "Load the deck estimator" },
    {
      type: "p",
      text: "The \"Price mine\" button at the top of this page opens the project estimator with a 16×12 ft deck, 3 ft above grade, and the mid-range tier already filled in. The mid-range AI-assisted planning estimate is $11,220.85–$14,292.85. That list does not include a permit line. A 3 ft deck is 36 inches, above the 30 inch line in R105.2, and the sample is treated as a permitted deck. One priced deck is on [[guide:12x16-deck-cost]]. What a deck bid should itemize is on [[guide:what-to-look-for-in-a-deck-quote]].",
    },
    { type: "h2", text: "Check your city" },
    {
      type: "ul",
      items: [
        "Ask whether your deck is exempt, and how the city measures height and area.",
        "Ask whether an attached deck, or a deck at the required exit door, needs a permit even if it is small and low.",
        "Ask for the current fee, and whether plan review is extra.",
        "Ask which inspections are required, including footings and the ledger.",
        "Local rules vary. A published cost page is not a permit.",
      ],
    },
    {
      type: "note",
      text: "Code sentences and city fee schedules are copied from the named public sources. This page does not invent a national permit threshold or fee. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.",
    },
  ],
}

export const batch1230Guides: GuideDef[] = [
  carpet,
  panel,
  gutters,
  exteriorPaint,
  garage,
  chainLink,
  attic,
  addition,
  tile,
  electricalQuote,
  plumbingQuote,
  drywallQuote,
  flooringQuote,
  quartzGranite,
  deckPermit,
]
