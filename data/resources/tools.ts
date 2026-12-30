import type { ToolDef } from "@/data/resources/types"
import type { ProjectType } from "@/lib/types"
import { STATE_WAGES } from "@/data/bls-oews-kitchen-labor-index-2025"
import { CALCULATOR_LINKS_UPDATED } from "@/lib/dates"

const waste = { id: "waste", label: "Waste", type: "number" as const, unit: "%", min: 0, max: 30, step: 1 }
const settling = { ...waste, label: "Settling allowance" }
const yesNo = (id: string, label: string, yes: string, no: string) => ({
  id,
  label,
  type: "select" as const,
  options: [
    { value: "yes", label: yes },
    { value: "no", label: no },
  ],
})
const stateOptions = [
  { value: "national", label: "National average (index 1.00)" },
  ...Object.entries(STATE_WAGES)
    .map(([code, row]) => ({ value: code, label: row.name }))
    .sort((a, b) => a.label.localeCompare(b.label)),
]

export const toolList: ToolDef[] = [
  {
    slug: "concrete-slab",
    kind: "concrete-slab",
    name: "Concrete slab calculator",
    title: "Concrete slab calculator",
    description:
      "Concrete slab calculator: turn length, width, and thickness into cubic yards and 40, 60, and 80 lb bag counts, with waste rounded up and the steps shown.",
    summary: "Yards and bags for a rectangular pad, patio, or shed slab.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "slab",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "thickness", label: "Thickness", type: "number", unit: "in", min: 1, max: 12, step: 0.5 },
      waste,
    ],
    defaults: { length: 10, width: 10, thickness: 4, waste: 10 },
    tips: [
      "A 4 inch pad is the usual residential patio thickness in the concrete patio guides. Use 6 inches when the pad will carry a hot tub, a vehicle, or a shed.",
      "QUIKRETE’s sheet is for pours 2 inches thick or more. Thinner repairs are a different product.",
      "The full estimate prices a pour both ways, in 80 lb bags and as a ready-mix short load, and lists the cheaper one. Small pads come out cheaper in bags. Around 2 yards and up, the short load wins, with HomeGuide’s $53 per yard adder and mixing fee on their own lines.",
    ],
    faq: [
      {
        question: "How many 80 lb bags are in a cubic yard?",
        answer: "QUIKRETE Concrete Mix No. 1101 yields about 0.60 cubic feet per 80 lb bag. A cubic yard is 27 cubic feet, so 27 ÷ 0.60 = 45 bags before waste. This calculator then adds your waste factor and rounds up.",
      },
      {
        question: "Does the count round up?",
        answer: "Yes. Any remainder becomes a whole bag. QUIKRETE’s own training sheet divides a 10×6×4 inch slab (20 cubic feet) by 0.60 and states 33 bags; 20 ÷ 0.60 is 33.3, so this tool returns 34 before waste.",
      },
      {
        question: "Where does the 0.60 cubic foot yield come from?",
        answer: "The QUIKRETE Concrete Mix data sheet, product No. 1101, revised October 2022. The same sheet lists 0.45 cubic feet for a 60 lb bag and 0.30 cubic feet for a 40 lb bag.",
      },
    ],
    projectTypes: ["concrete", "driveway", "shed"],
    guideSlugs: ["24x24-garage-cost", "40x60-concrete-slab-cost", "concrete-slab-and-gazebo-pad", "concrete-cost-per-yard", "bags-vs-ready-mix"],
    workspaceType: "concrete",
    group: "concrete",
    costPages: ["concrete", "patio", "driveway", "shed"],
    related: ["concrete-footing", "gravel-calculator", "cubic-yard-converter", "paver-calculator", "concrete-column"],
    sources: ["quikrete-1101", "homeguide-concrete", "homeguide-concrete-patio"],
  },
  {
    slug: "concrete-footing",
    kind: "concrete-footing",
    name: "Concrete footing calculator",
    title: "Concrete footing calculator",
    description:
      "Size a continuous footing in cubic yards and concrete bags from length, width, and depth, using QUIKRETE yields and a waste factor that rounds up.",
    summary: "Volume for a trench footing or a grade beam you can measure.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "footing",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 300, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "in", min: 4, max: 36, step: 1 },
      { id: "depth", label: "Depth", type: "number", unit: "in", min: 4, max: 48, step: 1 },
      waste,
    ],
    defaults: { length: 40, width: 16, depth: 8, waste: 10 },
    tips: [
      "Footing width and depth are a code question. Frost depth and soil are local. This page only turns the dimensions you enter into volume.",
      "QUIKRETE lists foundation walls and footings as a use for Concrete Mix, and still says the pour should be 2 inches thick or more.",
    ],
    faq: [
      {
        question: "Is this an engineered footing?",
        answer: "No. It multiplies the length, width, and depth you type. A building department or an engineer sets the section that is actually allowed.",
      },
      {
        question: "Why are width and depth in inches?",
        answer: "Footing sections are usually talked about in inches (a 16 by 8, for example) while the run of the wall is in feet. The formula converts inches to feet before dividing by 27.",
      },
    ],
    sections: [
      {
        heading: "Where this count is used",
        paragraphs: [
          "Building a retaining wall? See [[hub:retaining-wall-cost|retaining wall cost per square foot]] and [[guide:retaining-wall-cost-by-material|retaining wall cost by material]]. The parent cost page for a slab is [[hub:concrete-slab-cost|concrete slab cost]]. A deck that sits on footings is [[hub:deck-building-cost|deck building cost]].",
        ],
      },
    ],
    projectTypes: ["concrete", "addition", "retaining"],
    guideSlugs: ["40x60-concrete-slab-cost", "retaining-wall-permit-guide", "concrete-cost-per-yard", "bags-vs-ready-mix", "permit-basics"],
    workspaceType: "concrete",
    group: "concrete",
    costPages: ["concrete", "retaining", "addition", "deck"],
    related: ["concrete-slab", "concrete-column", "concrete-post-holes", "cubic-yard-converter"],
    sources: ["quikrete-1101"],
  },
  {
    slug: "concrete-column",
    kind: "concrete-column",
    name: "Concrete column calculator",
    title: "Concrete column and pier calculator",
    description:
      "Count cubic yards and bags for round or square piers from diameter or side, height, and how many you are pouring. Waste is included and bags round up.",
    summary: "Sonotube piers and square pads, one at a time or as a set.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "column",
    fields: [
      {
        id: "shape",
        label: "Shape",
        type: "select",
        options: [
          { value: "round", label: "Round tube" },
          { value: "square", label: "Square pier" },
        ],
      },
      { id: "diameter", label: "Diameter", type: "number", unit: "in", min: 6, max: 36, step: 1, showWhen: { id: "shape", value: "round" } },
      { id: "side", label: "Square side", type: "number", unit: "in", min: 6, max: 36, step: 1, showWhen: { id: "shape", value: "square" } },
      { id: "height", label: "Height", type: "number", unit: "ft", min: 0.5, max: 12, step: 0.5 },
      { id: "count", label: "How many", type: "number", min: 1, max: 40, step: 1 },
      waste,
    ],
    defaults: { shape: "round", diameter: 12, side: 12, height: 4, count: 4, waste: 10 },
    tips: [
      "The deck materials list uses 12 inch tubes. A 12 inch tube, 4 feet deep, is about 3.14 cubic feet, which is 6 bags of 80 lb mix before waste.",
      "A gazebo layout in the full estimate uses four piers under 160 square feet and six bags each for a 12 inch tube, 4 feet deep.",
    ],
    faq: [
      {
        question: "How is a round pier calculated?",
        answer: "Volume is π times the radius squared times the height, with the radius converted from inches to feet. Four 12 inch tubes, 4 feet tall, are about 12.57 cubic feet before waste.",
      },
      {
        question: "Can I use this for a sonotube?",
        answer: "Yes, if you enter the inside diameter of the tube and the filled height. The number is concrete volume, not the cardboard tube itself.",
      },
    ],
    projectTypes: ["concrete", "deck", "shed"],
    guideSlugs: ["concrete-slab-and-gazebo-pad", "bags-vs-ready-mix", "deck-boards-joists-and-cost", "shed-foundation-cost"],
    workspaceType: "concrete",
    group: "concrete",
    costPages: ["deck", "shed"],
    related: ["concrete-footing", "concrete-slab", "concrete-post-holes", "deck-board-calculator", "cubic-yard-converter"],
    sources: ["quikrete-1101"],
  },
  {
    slug: "concrete-post-holes",
    kind: "post-holes",
    name: "Post hole concrete calculator",
    title: "Fence post hole concrete calculator",
    description:
      "Find cubic feet and 80 lb bags for fence-post holes from diameter, depth, and post count. Bag yields follow QUIKRETE and every remainder rounds up.",
    summary: "Concrete per hole, then for the whole run.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "post",
    fields: [
      { id: "count", label: "Holes", type: "number", min: 1, max: 80, step: 1 },
      { id: "diameter", label: "Hole diameter", type: "number", unit: "in", min: 4, max: 24, step: 0.5 },
      { id: "depth", label: "Hole depth", type: "number", unit: "in", min: 6, max: 60, step: 1 },
      waste,
    ],
    defaults: { count: 11, diameter: 8, depth: 24, waste: 10 },
    tips: [
      "QUIKRETE’s sheet says to dig the hole about three times the post diameter and about one-third of the post length, then wait 24 hours before the post takes a load.",
      "The fence materials list uses a simpler allowance: two 80 lb bags on a privacy post and one on a picket post. An 8 inch by 24 inch hole is about 0.70 cubic feet, which rounds up to two 80 lb bags.",
    ],
    faq: [
      {
        question: "Why does the fence estimate say two bags when this form can say something else?",
        answer: "The published fence materials list is a per-post allowance, not a surveyed hole. This calculator uses the diameter and depth you enter. Match them and the bag counts match.",
      },
      {
        question: "Should I follow the one-third depth rule?",
        answer: "That is QUIKRETE’s installation note for setting a post. Frost depth, a pool barrier, or a local fence handout can ask for more. Portland, for example, treats pool fences as their own permit case.",
      },
    ],
    projectTypes: ["fence"],
    guideSlugs: ["what-to-look-for-in-a-fence-quote", "wood-fence-cost-per-foot", "plan-a-wood-fence", "permit-basics"],
    workspaceType: "fence",
    group: "concrete",
    costPages: ["fence"],
    related: ["fence-calculator", "concrete-footing", "concrete-slab", "concrete-column"],
    sources: ["quikrete-1101", "portland-fence"],
  },
  {
    slug: "gravel-calculator",
    kind: "gravel",
    name: "Gravel calculator",
    title: "Gravel calculator: tons and cubic yards",
    description:
      "Gravel calculator for crushed stone in tons and cubic yards. Tons use HomeGuide’s 60–80 sq ft per ton at 4 inches, plus the waste percentage you set.",
    summary: "Yards first, then a light and a heavy tonnage.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "gravel",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 400, step: 1 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "depth", label: "Depth", type: "number", unit: "in", min: 1, max: 18, step: 0.5 },
      waste,
    ],
    defaults: { length: 50, width: 12, depth: 4, waste: 10 },
    tips: [
      "HomeGuide’s gravel driveway guide says a passenger driveway wants about 5 to 6 inches total, in layers, and that you should order 10 to 15 percent extra for compaction.",
      "The same guide says one ton covers about 60 to 80 square feet at 4 inches. This tool shows both ends instead of inventing a single density.",
      "The BuildItCost driveway and slab materials lists order gravel by the cubic yard, which is the number to read if your supplier sells by the yard.",
    ],
    faq: [
      {
        question: "How many tons are in a cubic yard of gravel?",
        answer: "Using HomeGuide’s coverage, one ton covers 60 to 80 square feet at 4 inches. A cubic yard at 4 inches covers 81 square feet, so that is about 1.01 to 1.35 tons per yard. The quarry’s scale ticket is the number that matters on delivery day.",
      },
      {
        question: "Is pea gravel the same calculation?",
        answer: "The volume is the same. The weight may not be. HomeGuide treats pea gravel as a poor driveway surface because the stones roll, and prices it separately from crushed stone.",
      },
    ],
    sections: [
      {
        heading: "Driveways and walls",
        paragraphs: [
          "The parent cost page is [[hub:driveway-cost|driveway cost]]. Building a retaining wall? See [[hub:retaining-wall-cost|retaining wall cost per square foot]].",
        ],
      },
    ],
    projectTypes: ["driveway", "concrete", "patio"],
    guideSlugs: ["12x12-paver-patio-cost", "gravel-driveway-cost", "paver-base-sand-and-cost", "concrete-vs-asphalt-driveway", "shed-foundation-cost"],
    workspaceType: "driveway",
    group: "landscaping",
    costPages: ["driveway", "retaining", "patio"],
    related: ["asphalt-calculator", "paver-calculator", "concrete-slab", "cubic-yard-converter", "soil-calculator"],
    sources: ["homeguide-gravel", "homeguide-patio"],
  },
  {
    slug: "mulch-calculator",
    kind: "mulch",
    name: "Mulch calculator",
    title: "Mulch calculator",
    description:
      "Mulch calculator for beds: cubic yards from length, width, and depth, plus bags if you enter a bag size. Yard math matches UF/IFAS: sq ft × inches ÷ 324.",
    summary: "Bulk yards for a bed, plus bags if you enter a bag size.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "bed",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "depth", label: "Depth", type: "number", unit: "in", min: 0.5, max: 8, step: 0.5 },
      { id: "bagCuFt", label: "Bag size (optional)", type: "number", unit: "ft³", min: 0, max: 4, step: 0.25 },
    ],
    defaults: { length: 20, width: 4, depth: 3, bagCuFt: 0 },
    tips: [
      "UF/IFAS says one cubic yard covers 108 square feet at 3 inches, and recommends about 3 inches around established plants. Seedlings and herbs stay closer to 1 inch.",
      "Keep mulch off the trunk. UF/IFAS warns that piling it against the bark holds moisture and invites rot.",
      "Leave bag size at 0 if you are buying bulk. If you type the cubic feet printed on a bag, the tool rounds up to whole bags.",
    ],
    faq: [
      {
        question: "Why divide by 324?",
        answer: "A cubic yard is 27 cubic feet. One inch is 1/12 of a foot, and 27 × 12 = 324. UF/IFAS uses the same divisor: square feet times inches, divided by 324.",
      },
      {
        question: "Does this price the mulch?",
        answer: "No. Coverage here is a volume from UF/IFAS. A delivered price depends on the yard, and this page does not invent one.",
      },
    ],
    projectTypes: ["driveway", "patio"],
    guideSlugs: ["mulch-and-topsoil-coverage", "gravel-driveway-cost"],
    workspaceType: "patio",
    group: "landscaping",
    costPages: ["patio", "retaining"],
    related: ["soil-calculator", "gravel-calculator", "cubic-yard-converter", "paver-calculator"],
    sources: ["uf-mulch"],
  },
  {
    slug: "cubic-yard-converter",
    kind: "volume",
    name: "Cubic yard calculator",
    title: "Cubic yard calculator",
    description:
      "Cubic yard calculator and converter for cubic feet, cubic yards, cubic meters, and liters. One cubic yard is 27 cubic feet, the divisor other tools use.",
    summary: "A plain volume converter for orders that arrive in mixed units.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "volume",
    fields: [
      { id: "amount", label: "Amount", type: "number", min: 0, max: 100000, step: 0.01 },
      {
        id: "unit",
        label: "Unit",
        type: "select",
        options: [
          { value: "cuft", label: "Cubic feet" },
          { value: "cuyd", label: "Cubic yards" },
          { value: "cum", label: "Cubic meters" },
          { value: "liter", label: "Liters" },
        ],
      },
    ],
    defaults: { amount: 27, unit: "cuft" },
    tips: [
      "Ready-mix is sold by the cubic yard. Bagged concrete is sold by the bag, and the bag’s yield is in cubic feet. Divide cubic feet by 27 when a supplier asks for yards.",
      "Mulch coverage published by UF/IFAS is also just this conversion: 27 cubic feet spread 1 inch deep covers 324 square feet.",
    ],
    faq: [
      {
        question: "How many cubic feet are in a yard?",
        answer: "27. A yard is 3 feet on a side, and 3 × 3 × 3 = 27.",
      },
      {
        question: "How many liters are in a cubic yard?",
        answer: "One cubic meter is 1,000 liters and about 35.3147 cubic feet. A cubic yard is 27 cubic feet, which is about 764.6 liters.",
      },
    ],
    projectTypes: ["concrete", "driveway"],
    guideSlugs: ["concrete-cost-per-yard", "bags-vs-ready-mix", "mulch-and-topsoil-coverage"],
    workspaceType: "concrete",
    group: "concrete",
    costPages: ["concrete", "gutters"],
    related: ["concrete-slab", "gravel-calculator", "mulch-calculator", "soil-calculator", "asphalt-calculator"],
    sources: ["quikrete-1101", "uf-mulch"],
  },
  {
    slug: "paver-calculator",
    kind: "pavers",
    name: "Paver calculator",
    title: "Paver calculator with sand",
    description:
      "Paver calculator with sand: count pavers from the piece size, then gravel base, bedding sand, and a Techniseal polymeric-sand range. Waste rounds up.",
    summary: "Pieces, base yards, bedding yards, and joint-sand bags.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "paver",
    fields: [
      { id: "length", label: "Patio length", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "width", label: "Patio width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "paverL", label: "Paver length", type: "number", unit: "in", min: 2, max: 36, step: 0.25 },
      { id: "paverW", label: "Paver width", type: "number", unit: "in", min: 2, max: 36, step: 0.25 },
      { id: "base", label: "Gravel base", type: "number", unit: "in", min: 0, max: 12, step: 1 },
      { id: "sand", label: "Bedding sand", type: "number", unit: "in", min: 0, max: 3, step: 0.5 },
      {
        id: "joint",
        label: "Joint width",
        type: "select",
        options: [
          { value: "narrow", label: "Narrow joints" },
          { value: "wide", label: "Wide joints" },
        ],
      },
      waste,
    ],
    defaults: { length: 12, width: 14, paverL: 8, paverW: 4, base: 4, sand: 1, joint: "narrow", waste: 10 },
    tips: [
      "The patio materials list uses 4 inches of gravel (6 inches on the deep or premium variant) and about 1 inch of bedding sand. Edit those depths if your detail is different.",
      "Techniseal RG+ covers 60–120 square feet per 50 lb bag on narrow joints and 25–40 on wide joints. The tool shows both ends of the range you pick.",
      "Set the paver length and width to the module you are buying. The piece count is only as good as that face size.",
    ],
    faq: [
      {
        question: "Does waste apply to the gravel too?",
        answer: "Yes. The same waste percent is applied to paver area, gravel, and bedding sand, then pavers and sand bags are rounded up. Gravel stays in cubic yards because it is ordered in bulk.",
      },
      {
        question: "What is a narrow joint for polymeric sand?",
        answer: "Techniseal’s RG+ sheet separates narrow-joint coverage (60–120 sq ft per 50 lb bag) from wide-joint coverage (25–40). The product itself allows joints from 1/16 inch to 1 inch, at least 1.5 inches deep.",
      },
    ],
    projectTypes: ["patio", "driveway"],
    guideSlugs: ["12x12-paver-patio-cost", "paver-base-sand-and-cost", "concrete-vs-pavers", "concrete-patio-cost"],
    workspaceType: "patio",
    group: "concrete",
    costPages: ["patio", "retaining"],
    related: ["gravel-calculator", "concrete-slab", "cubic-yard-converter", "mulch-calculator"],
    sources: ["techniseal", "homeguide-patio"],
  },
  {
    slug: "fence-calculator",
    kind: "fence",
    name: "Fence calculator",
    title: "Fence calculator",
    description:
      "Fence calculator for a straight wood fence: posts, rails, pickets, and concrete per post. Spacing, privacy or picket style, and hole size stay editable.",
    summary: "The same bay math the fence materials list uses, with a hole-volume check.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "fence",
    fields: [
      { id: "length", label: "Run", type: "number", unit: "ft", min: 0, max: 500, step: 1 },
      { id: "spacing", label: "Post spacing", type: "number", unit: "ft", min: 4, max: 10, step: 0.5 },
      {
        id: "style",
        label: "Style",
        type: "select",
        options: [
          { value: "privacy", label: "Privacy, boards touching" },
          { value: "picket", label: "Picket, 2 in gaps" },
        ],
      },
      { id: "diameter", label: "Hole diameter", type: "number", unit: "in", min: 6, max: 18, step: 1 },
      { id: "depth", label: "Hole depth", type: "number", unit: "in", min: 12, max: 48, step: 1 },
    ],
    defaults: { length: 80, spacing: 8, style: "privacy", diameter: 8, depth: 24 },
    tips: [
      "Posts sit at each end and at every spacing break. An 80 foot run at 8 feet is 10 bays and 11 posts.",
      "Privacy uses three rails per bay and boards butted at 5.5 inches. Picket uses two rails and a 2 inch gap, which is one board about every 7.5 inches.",
      "Call 811 before you dig, and read the local fence handout. Portland and Nashville do not use the same height rules.",
    ],
    faq: [
      {
        question: "How many pickets are on a privacy fence?",
        answer: "Boards are counted at a 5.5 inch face with no gap. An 80 foot run is ceil(80 × 12 ÷ 5.5) = 175 pickets. A gate is extra and is not inside that count.",
      },
      {
        question: "Which concrete number should I buy?",
        answer: "The estimate allowance is 2 bags per privacy post and 1 per picket post. The hole line uses your diameter and depth at 0.60 cubic feet per 80 lb bag. Buy the larger of the two if the hole is bigger than the allowance.",
      },
    ],
    projectTypes: ["fence"],
    guideSlugs: ["200-ft-chain-link-fence-cost", "what-to-look-for-in-a-fence-quote", "wood-fence-cost-per-foot", "plan-a-wood-fence", "permit-basics"],
    workspaceType: "fence",
    group: "framing",
    costPages: ["fence"],
    related: ["concrete-post-holes", "lumber-calculator", "paint-calculator", "deck-board-calculator"],
    sources: ["quikrete-1101", "homeguide-fence", "portland-fence", "nashville-fence"],
  },
  {
    slug: "deck-board-calculator",
    kind: "deck",
    name: "Deck board calculator",
    title: "Deck board calculator",
    description:
      "Deck board calculator for joists, beams, posts, footing bags, and boards from the materials list used on estimates. Board width and waste are editable.",
    summary: "Framing counts plus the boards you actually order.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "deck",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 40, step: 0.5 },
      { id: "width", label: "Width (joist span)", type: "number", unit: "ft", min: 0, max: 20, step: 0.5 },
      { id: "height", label: "Height above grade", type: "number", unit: "ft", min: 0, max: 12, step: 0.5 },
      { id: "boardFace", label: "Board face", type: "number", unit: "in", min: 3, max: 12, step: 0.25 },
      { id: "boardLength", label: "Board length", type: "number", unit: "ft", min: 6, max: 20, step: 1 },
      {
        id: "railing",
        label: "Railing",
        type: "select",
        options: [
          { value: "yes", label: "Include railing" },
          { value: "no", label: "No railing" },
        ],
      },
      waste,
    ],
    defaults: { length: 16, width: 12, height: 3, boardFace: 5.5, boardLength: 12, railing: "yes", waste: 10 },
    tips: [
      "Joists are 16 inches on center along the length, with one extra at the end. The width is the joist span, and each joist is stocked to the next common length.",
      "A 5.5 inch face on a 12 foot board covers 5.5 square feet. That is the coverage the published deck estimate uses before the 10 percent waste.",
      "Footing bags assume a 12 inch round pier. They are a quantity, not a frost-depth design.",
    ],
    faq: [
      {
        question: "Why 13 joists on a 16 by 12 deck?",
        answer: "Sixteen feet divided by 16 inches is 12 spaces, and a deck needs a joist at both ends, so the count is 13. Each one is a 12 foot stock, which is 156 linear feet.",
      },
      {
        question: "Does this include hidden fasteners?",
        answer: "The board and joist counts are here. A full deck estimate also prices hangers, screws or clips, and railing. Start that estimate from the button below if you want the dollar lines.",
      },
    ],
    projectTypes: ["deck", "decking"],
    guideSlugs: ["12x16-deck-cost", "what-to-look-for-in-a-deck-quote", "deck-boards-joists-and-cost", "wood-vs-composite-deck"],
    workspaceType: "deck",
    group: "framing",
    costPages: ["deck", "decking"],
    related: ["lumber-calculator", "stair-calculator", "concrete-column", "concrete-footing", "fence-calculator"],
    sources: ["quikrete-1101", "homeguide-deck"],
  },
  {
    slug: "tile-flooring-calculator",
    kind: "tile",
    name: "Tile calculator",
    title: "Tile calculator",
    description:
      "Tile calculator: order tile by the box after waste, then thinset and sanded grout from Custom’s coverage charts. Change the box size to your actual carton.",
    summary: "Square feet, boxes, mortar bags, and grout bags.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "tile",
    fields: [
      { id: "area", label: "Area", type: "number", unit: "sq ft", min: 0, max: 5000, step: 1 },
      { id: "box", label: "Coverage per box", type: "number", unit: "sq ft", min: 1, max: 50, step: 0.5 },
      {
        id: "trowel",
        label: "Trowel",
        type: "select",
        options: [
          { value: "quarter", label: "1/4 × 1/4 in notch" },
          { value: "three-eighth", label: "1/4 × 3/8 in notch" },
        ],
      },
      {
        id: "tile",
        label: "Tile size",
        type: "select",
        options: [
          { value: "12x12", label: "12 × 12 in" },
          { value: "12x24", label: "12 × 24 in" },
          { value: "6x6", label: "6 × 6 in" },
        ],
      },
      {
        id: "joint",
        label: "Grout joint",
        type: "select",
        options: [
          { value: "1/8", label: "1/8 in" },
          { value: "1/4", label: "1/4 in" },
          { value: "3/8", label: "3/8 in" },
          { value: "1/2", label: "1/2 in" },
        ],
      },
      waste,
    ],
    defaults: { area: 200, box: 15, trowel: "three-eighth", tile: "12x12", joint: "1/4", waste: 12 },
    tips: [
      "Floor tile in the price file carries 12 percent waste and a 15 square foot box. A diagonal layout needs more waste than that.",
      "VersaBond’s 50 lb chart is 60–67 square feet with a 1/4 × 3/8 inch notch, and 85–95 with a 1/4 × 1/4 inch notch. Larger tile often needs the bigger notch, and sometimes back-troweling.",
      "Polyblend sanded grout is for joints from 1/8 to 1/2 inch. The bag count uses the square-foot figure on that exact row of the chart.",
    ],
    faq: [
      {
        question: "Why two thinset counts?",
        answer: "Custom prints a minimum and a maximum coverage for each trowel. The higher bag count is the minimum coverage. Buy that one unless a test tile shows you are landing at the generous end.",
      },
      {
        question: "Does this work for vinyl plank?",
        answer: "The box math does: area, waste, square feet per carton, round up. Thinset and grout are for tile. A floating floor does not use them.",
      },
    ],
    projectTypes: ["flooring", "backsplash", "bathroom"],
    guideSlugs: ["cost-to-carpet-a-12x12-room", "500-sq-ft-tile-floor-cost", "what-to-look-for-in-a-flooring-quote", "tub-to-shower-conversion-cost", "lvp-vs-laminate-vs-hardwood"],
    workspaceType: "flooring",
    group: "interior",
    costPages: ["kitchen", "bathroom", "flooring", "backsplash", "vanity", "laundry"],
    related: ["drywall-calculator", "paint-calculator", "countertop-calculator", "kitchen-remodel-cost-calculator"],
    sources: ["versabond", "polyblend"],
  },
  {
    slug: "drywall-calculator",
    kind: "drywall",
    name: "Drywall calculator",
    title: "Drywall calculator",
    description:
      "Drywall calculator for 4×8 or 4×12 sheets, joint-compound gallons, and a tape range. Mud follows USG’s 10 gallons per 1,000 sq ft, and sheets round up.",
    summary: "Sheets, pails, and tape for a rectangular room.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "wall",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "height", label: "Wall height", type: "number", unit: "ft", min: 6, max: 16, step: 0.5 },
      { id: "openings", label: "Openings to skip", type: "number", unit: "sq ft", min: 0, max: 400, step: 1 },
      { id: "sheet", label: "Sheet size", type: "number", unit: "sq ft", min: 16, max: 64, step: 1 },
      {
        id: "ceiling",
        label: "Ceiling",
        type: "select",
        options: [
          { value: "yes", label: "Include ceiling" },
          { value: "no", label: "Walls only" },
        ],
      },
      waste,
    ],
    defaults: { length: 12, width: 12, height: 8, openings: 21, sheet: 32, ceiling: "yes", waste: 10 },
    tips: [
      "HomeGuide lists common sheets as 4×8, 4×10, and 4×12. Divide by 32, 40, or 48. This form starts at 32.",
      "USG’s All Purpose compound covers about 10 gallons per 1,000 square feet and is sold in a 4.5 gallon pail. HomeGuide’s “one gallon per 100 square feet” is the same rate.",
      "HomeGuide’s sheet-count steps say not to subtract doors and windows. You can set openings to 0 to follow that, or leave a deduction if you would rather not buy board for a doorway.",
    ],
    faq: [
      {
        question: "How much tape is on a sheet?",
        answer: "HomeGuide says each 4×8 sheet needs about 10 to 16 feet of joint tape. The result shows that range times the sheet count, rather than a single invented length.",
      },
      {
        question: "Does a skim coat use the same mud?",
        answer: "The USG figure is for embedding tape and the finish coats described on the submittal. A full-wall skim is extra, and the sheet does not give a separate skim rate, so it is not added here.",
      },
    ],
    projectTypes: ["drywall", "basement", "addition"],
    guideSlugs: ["what-to-look-for-in-a-drywall-quote", "cost-to-drywall-a-12x12-room", "drywall-cost-and-quantities", "interior-paint-planning", "basement-egress-window-cost"],
    workspaceType: "drywall",
    group: "interior",
    costPages: ["drywall", "basement", "closet", "office", "addition"],
    related: ["paint-calculator", "tile-flooring-calculator", "lumber-calculator"],
    sources: ["usg-compound", "homeguide-drywall"],
  },
  {
    slug: "paint-calculator",
    kind: "paint",
    name: "Paint calculator",
    title: "Paint calculator",
    description:
      "Paint calculator for wall and ceiling gallons from room size, coats, and coverage. Doors and windows come out at 21 and 16 square feet; gallons round up.",
    summary: "Gallons for walls, an optional ceiling, and primer.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "paint",
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      { id: "height", label: "Wall height", type: "number", unit: "ft", min: 6, max: 16, step: 0.5 },
      { id: "doors", label: "Doors", type: "number", min: 0, max: 8, step: 1 },
      { id: "windows", label: "Windows", type: "number", min: 0, max: 12, step: 1 },
      { id: "coats", label: "Coats", type: "number", min: 1, max: 4, step: 1 },
      { id: "coverage", label: "Coverage", type: "number", unit: "sq ft/gal", min: 200, max: 450, step: 10 },
      {
        id: "ceiling",
        label: "Ceiling",
        type: "select",
        options: [
          { value: "yes", label: "Paint the ceiling" },
          { value: "no", label: "Walls only" },
        ],
      },
      {
        id: "primer",
        label: "Primer",
        type: "select",
        options: [
          { value: "yes", label: "Include primer" },
          { value: "no", label: "No primer" },
        ],
      },
    ],
    defaults: { length: 12, width: 12, height: 8, doors: 1, windows: 1, coats: 2, coverage: 350, ceiling: "yes", primer: "no" },
    tips: [
      "Sherwin-Williams SuperPaint Interior lists 350–400 square feet per gallon at 4 mils wet. The form starts at 350.",
      "HomeGuide’s own measuring example uses 300–400 square feet per gallon and subtracts 21 square feet per door and 16 per window.",
      "Sherwin-Williams’ calculator FAQ says a gallon of primer covers about 200–300 square feet. Primer here uses 250, the middle of that range.",
    ],
    faq: [
      {
        question: "Why might I need more than the label says?",
        answer: "The SuperPaint sheet measures coverage at a stated film thickness. Bare drywall, a drastic color change, and texture all use more. The sheet’s application notes say two coats help when hiding is the issue.",
      },
      {
        question: "Is labor included?",
        answer: "No. This is gallons. HomeGuide’s painting guide prices labor separately, often $1 to $3 per square foot, with many painters charging a few hundred dollars as a minimum.",
      },
    ],
    projectTypes: ["painting", "kitchen", "office"],
    guideSlugs: ["2000-sq-ft-exterior-painting-cost", "what-to-look-for-in-a-painting-quote", "1500-sq-ft-interior-painting-cost", "interior-paint-planning", "how-to-read-a-quote"],
    workspaceType: "painting",
    group: "interior",
    costPages: ["kitchen", "bathroom", "painting", "drywall", "basement", "siding", "windows", "closet", "laundry", "office"],
    related: ["drywall-calculator", "tile-flooring-calculator", "countertop-calculator", "siding-calculator"],
    sources: ["sw-superpaint", "sw-calculator", "homeguide-paint"],
  },
  {
    slug: "countertop-calculator",
    kind: "countertop",
    name: "Countertop calculator",
    title: "Countertop square foot calculator",
    description:
      "Turn a cabinet run and counter depth into square feet, plus an optional 18 sq ft island. Depth starts at 25 inches, matching the full estimate.",
    summary: "Square feet for a slab, a sheet, or a shop drawing.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "counter",
    fields: [
      { id: "run", label: "Base cabinet run", type: "number", unit: "ft", min: 0, max: 40, step: 0.5 },
      { id: "depth", label: "Counter depth", type: "number", unit: "in", min: 18, max: 36, step: 0.5 },
      {
        id: "island",
        label: "Island",
        type: "select",
        options: [
          { value: "no", label: "No island" },
          { value: "yes", label: "Add 18 sq ft" },
        ],
      },
      waste,
    ],
    defaults: { run: 14, depth: 25, island: "no", waste: 8 },
    tips: [
      "Square feet are what stone shops price. HomeGuide’s installed ranges are per square foot and already mix material and labor, so do not multiply those ranges by a second labor factor.",
      "An 8 percent waste matches the countertop line in the price file. A simple rectangle with no sink may need less; a busy layout with a cooktop cutout may need more.",
    ],
    faq: [
      {
        question: "Why 25 inches?",
        answer: "The published countertop materials list assumes about 25 inches of depth on the cabinet run, which is 2.08 feet. A 14 foot run is about 29.2 square feet before waste.",
      },
      {
        question: "Does this include the backsplash?",
        answer: "No. A tile backsplash is a separate area. Use the tile calculator for boxes, thinset, and grout.",
      },
    ],
    projectTypes: ["counters", "kitchen", "cabinets"],
    guideSlugs: ["quartz-vs-granite-cost", "countertop-cost-by-material", "plan-a-countertop-swap", "cabinet-refacing-vs-new-doors"],
    workspaceType: "counters",
    group: "interior",
    costPages: ["kitchen", "counters", "cabinets", "vanity"],
    related: ["kitchen-remodel-cost-calculator", "tile-flooring-calculator", "paint-calculator", "drywall-calculator"],
    sources: ["homeguide-cabinets"],
  },
  {
    slug: "kitchen-remodel-cost-calculator",
    kind: "kitchen-remodel",
    name: "Kitchen remodel cost calculator",
    title: "Kitchen remodel cost calculator",
    description:
      "Kitchen remodel cost calculator: 2026 estimate by size, tier, and state, with materials, labor, permits, and contingency. AI-assisted, not a quote.",
    summary: "Materials, labor, permits, and a contingency for a kitchen remodel, adjusted by state.",
    updated: CALCULATOR_LINKS_UPDATED,
    diagram: "none",
    fields: [
      {
        id: "size",
        label: "Kitchen size",
        type: "select",
        options: [
          { value: "small", label: "Small galley, 10 × 12 ft" },
          { value: "typical", label: "Typical, 12 × 14 ft (168 sq ft)" },
          { value: "large", label: "Large, 14 × 18 ft (252 sq ft)" },
          { value: "custom", label: "Enter my own length and width" },
        ],
      },
      { id: "length", label: "Room length", type: "number", unit: "ft", min: 0, max: 60, step: 0.5, showWhen: { id: "size", value: "custom" } },
      { id: "width", label: "Room width", type: "number", unit: "ft", min: 0, max: 60, step: 0.5, showWhen: { id: "size", value: "custom" } },
      { id: "cabinetRunFt", label: "Base cabinet run", type: "number", unit: "ft, 0 = from room size", min: 0, max: 80, step: 0.5 },
      {
        id: "tier",
        label: "Quality tier",
        type: "select",
        options: [
          { value: "budget", label: "Budget" },
          { value: "midrange", label: "Mid-range" },
          { value: "premium", label: "Premium" },
        ],
      },
      {
        id: "layout",
        label: "Layout",
        type: "select",
        options: [
          { value: "galley", label: "Galley" },
          { value: "l-shape", label: "L-shape" },
          { value: "u-shape", label: "U-shape" },
          { value: "island", label: "Island (adds 18 sq ft)" },
        ],
      },
      { id: "state", label: "State (labor only)", type: "select", options: stateOptions },
      { id: "zip", label: "ZIP code (optional, sets the state)", type: "text", placeholder: "5 digits", maxLength: 5 },
      {
        id: "cabinets",
        label: "Cabinets",
        type: "select",
        options: [
          { value: "replace", label: "Replace with new cabinets" },
          { value: "reface", label: "Reface doors and drawer fronts" },
          { value: "keep", label: "Keep the cabinets" },
        ],
      },
      {
        id: "counterMaterial",
        label: "Countertop",
        type: "select",
        options: [
          { value: "tier", label: "Follow the quality tier" },
          { value: "laminate", label: "Laminate" },
          { value: "butcher", label: "Butcher block" },
          { value: "quartz", label: "Quartz, shop-fabricated" },
          { value: "none", label: "No new countertop" },
        ],
      },
      yesNo("flooring", "Flooring", "New flooring", "Keep the floor"),
      {
        id: "floorMaterial",
        label: "Floor material",
        type: "select",
        showWhen: { id: "flooring", value: "yes" },
        options: [
          { value: "tier", label: "Follow the quality tier" },
          { value: "lvp", label: "Luxury vinyl plank" },
          { value: "laminate", label: "Laminate" },
          { value: "engineered", label: "Engineered wood" },
          { value: "tile", label: "Tile" },
        ],
      },
      yesNo("backsplash", "Backsplash", "New tile backsplash", "No backsplash"),
      yesNo("sinkFaucet", "Sink and faucet", "New sink and faucet", "Keep the sink and faucet"),
      yesNo("appliances", "Appliances", "Add an appliance package", "No appliances"),
      yesNo("lightingElectrical", "Lighting and electrical", "Add recessed lighting (6 cans)", "No new lighting"),
      yesNo("plumbingRelocation", "Plumbing relocation", "Move one plumbing fixture", "Plumbing stays put"),
    ],
    defaults: {
      size: "typical",
      length: 12,
      width: 14,
      cabinetRunFt: 0,
      tier: "midrange",
      layout: "island",
      state: "national",
      zip: "",
      cabinets: "replace",
      counterMaterial: "tier",
      flooring: "yes",
      floorMaterial: "tier",
      backsplash: "yes",
      sinkFaucet: "yes",
      appliances: "no",
      lightingElectrical: "no",
      plumbingRelocation: "no",
    },
    tips: [
      "AI-assisted planning estimate from cited public sources, not a quote. Get written bids before you sign.",
      "The form opens on the same kitchen as the mid-range typical row on the kitchen remodel cost page: 168 sq ft, island, new cabinets, national prices. Materials ($20,678.21) and labor ($21,000–$31,080) match that page; permits and a 5% contingency are added on top.",
      "Materials use the November 2026 national price file at one unit price per tier, so low, likely, and high are the same. Only labor moves with the state.",
      "Layout only changes the island here. The cabinet run comes from 42% of the room perimeter unless you type your own run, which is the better choice for a galley, L-shape, or U-shape you have measured.",
      "Turning a scope off takes out its materials and its labor component. Keeping the floor removes flooring labor at the flooring rate per sq ft; keeping the cabinets removes cabinet labor per door and drawer front.",
    ],
    faq: [
      {
        question: "What does the kitchen remodel cost calculator total include?",
        answer: "Materials with waste counted (cabinets, countertop, backsplash tile and setting materials, flooring, sink, faucet, and paint), a labor range, permits, and a 5% contingency. Appliances, new lighting, and moved plumbing are added only when you turn them on. Material prices are before sales tax and delivery. There is no separate line for design fees, demolition and disposal, structural changes, or a gas line.",
      },
      {
        question: "Why don’t materials change with the state?",
        answer: "The price file is national. This calculator adjusts labor only, with a wage index from the Bureau of Labor Statistics, so the materials subtotal stays on the November 2026 national prices. A local supplier quote is the way to price materials for your area.",
      },
      {
        question: "Is this a quote?",
        answer: "No. It is an AI-assisted planning estimate from cited public sources, not a quote. A contractor prices your actual room, the condition behind the walls, and local rules.",
      },
      {
        question: "Why is labor $21,000–$31,080 here and not HomeGuide’s $2,300–$7,500 or Angi’s 25 percent?",
        answer: "They measure different things. This range is the site’s mid-range kitchen labor rate, $125–$185 per square foot of floor, times 168 sq ft, for a full replace with every trade. HomeGuide’s page says kitchen remodel labor averages $2,300 to $7,500 and is typically at least 15% of the budget. Angi says labor typically accounts for 25% of the total bill. Neither is a per-square-foot rate for the same scope, so the calculator does not blend them; compare a bid’s labor line with the scope it covers.",
      },
      {
        question: "How much are kitchen remodel permits?",
        answer: "HomeGuide says kitchen remodeling permits cost $500 to $1,500, and that most contractor bids include the permit fees. Angi says building permits cost an average of $460 to $2,770 and that most kitchen remodels need several, covering electrical, plumbing, demolition, and construction. The calculator uses HomeGuide’s range and its midpoint, $1,000. When you keep the cabinets and add no wiring or plumbing work, permits are set to $0, but some cities still require one.",
      },
      {
        question: "Why a 5% contingency?",
        answer: "HomeGuide’s kitchen remodel page says to add at least 5% when calculating your expected costs to account for unexpected issues. The calculator takes 5% of materials plus likely labor plus likely permits and adds that amount to the low, likely, and high totals.",
      },
      {
        question: "Are appliances included?",
        answer: "Only when you turn them on. The kitchen materials list has no appliances, so the default total leaves them out. Turned on, the calculator adds HomeGuide’s $2,500 to $6,800 installed for a matching dishwasher, microwave, range, and refrigerator, as its own line.",
      },
      {
        question: "How is the state labor index built?",
        answer: "For each state, it averages the May 2025 BLS median hourly wages for carpenters, electricians, plumbers, and tile and stone setters, then divides by the same average for the United States. Where BLS publishes no median for a trade in a state, that trade is left out of both averages. A ZIP code picks the state from the first three digits, using the Census Bureau’s 2020 ZIP Code Tabulation Area to county file.",
      },
    ],
    projectTypes: ["kitchen", "counters", "cabinets"],
    guideSlugs: ["10x10-kitchen-remodel-cost", "what-to-look-for-in-a-kitchen-remodel-quote", "kitchen-remodel-cost-breakdown", "countertop-cost-by-material", "cabinet-refacing-vs-new-doors"],
    workspaceType: "kitchen",
    group: "interior",
    costPages: ["kitchen", "counters", "cabinets"],
    related: ["countertop-calculator", "tile-flooring-calculator", "paint-calculator", "financing-calculator", "remodel-roi"],
    sources: [
      "homeguide-kitchen",
      "angi-kitchen",
      "cvv-2025-kitchen-major-midrange",
      "bls-oews-carpenters",
      "bls-oews-electricians",
      "bls-oews-plumbers",
      "bls-oews-tile-setters",
      "bls-oews-state-2025",
      "bls-oews-state-2025-api",
      "census-zcta-county-2020",
    ],
  },
  {
    slug: "lumber-calculator",
    kind: "lumber",
    name: "Lumber and board foot calculator",
    title: "Lumber and board foot calculator",
    description:
      "Lumber and board foot calculator: nominal thickness, width, length, and piece count give board feet, waste, and linear feet, with dressed size shown apart.",
    summary: "Board feet, pieces, and linear feet for one lumber size at a time.",
    diagram: "board",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      {
        id: "size",
        label: "Nominal size",
        type: "select",
        options: [
          { value: "1x4", label: "1×4" },
          { value: "1x6", label: "1×6" },
          { value: "2x4", label: "2×4" },
          { value: "2x6", label: "2×6" },
          { value: "2x8", label: "2×8" },
          { value: "2x10", label: "2×10" },
          { value: "2x12", label: "2×12" },
          { value: "4x4", label: "4×4" },
          { value: "6x6", label: "6×6" },
          { value: "custom", label: "Custom nominal size" },
        ],
      },
      { id: "thickness", label: "Nominal thickness", type: "number", unit: "in", min: 0.25, max: 12, step: 0.25, showWhen: { id: "size", value: "custom" } },
      { id: "width", label: "Nominal width", type: "number", unit: "in", min: 1, max: 24, step: 0.5, showWhen: { id: "size", value: "custom" } },
      { id: "length", label: "Length", type: "number", unit: "ft", min: 1, max: 40, step: 1 },
      { id: "count", label: "Pieces", type: "number", min: 1, max: 1000, step: 1 },
      waste,
    ],
    defaults: { size: "2x4", thickness: 2, width: 4, length: 8, count: 10, waste: 10 },
    tips: [
      "One 2×4 that is 8 ft long is (2 × 4 × 8) ÷ 12 = 5.33 board feet. Ten of them are 53.33 board feet before waste.",
      "Board feet are a volume for ordering and pricing hardwood or bulk lumber. Many yards price framing lumber by the piece, so the piece count is the number to take to the counter.",
      "The 10% waste default matches the deck board calculator. Raise it for knotty grades, long spans you will cut down, or boards you will rip.",
      "This counts volume. It is not a span table and does not size joists or beams.",
    ],
    faq: [
      {
        question: "Do board feet use the nominal or the actual size?",
        answer: "The nominal size. NLGA’s grading rules (paragraphs 23–25) define board measure on nominal thickness and width, so a 2×4 counts as 2 by 4 inches even though it is about 1½ by 3½ inches after drying and planing.",
      },
      {
        question: "What are the actual sizes of common boards?",
        answer: "The American Wood Council’s softwood lumber EPD lists a 2×4 at 1.5 × 3.5 in, a 2×6 at 1.5 × 5.5 in, a 2×8 at 1.5 × 7.25 in, a 2×10 at 1.5 × 9.25 in, a 2×12 at 1.5 × 11.25 in, and a 4×4 at 3.5 × 3.5 in. Use those for fit, not for the board-foot total.",
      },
      {
        question: "How do I count a mixed order?",
        answer: "Run each size and length on its own and add the board feet. A deck frame, for example, is joists at one size plus beams and posts at others. The deck board calculator lists those lines for a whole deck.",
      },
    ],
    projectTypes: ["deck", "decking", "shed"],
    guideSlugs: ["24x24-garage-cost", "12x16-shed-cost", "what-to-look-for-in-a-deck-quote", "deck-boards-joists-and-cost", "wood-vs-composite-deck"],
    links: [
      { href: "/deck-board-cost", label: "Deck board replacement cost" },
      { href: "/deck-building-cost", label: "Deck building cost" },
      { href: "/estimates?type=deck", label: "Published deck estimates" },
    ],
    workspaceType: "deck",
    group: "framing",
    costPages: ["deck", "decking"],
    related: ["deck-board-calculator", "stair-calculator", "fence-calculator", "roofing-calculator"],
    sources: ["nlga-2025", "awc-lumber-epd"],
  },
  {
    slug: "roofing-calculator",
    kind: "roofing",
    name: "Roofing calculator",
    title: "Roofing calculator: squares and shingles",
    description:
      "Roofing calculator for a simple gable: roof area, squares, and shingle bundles from footprint and pitch, plus underlayment, drip edge, starter, and ridge.",
    summary: "Squares, bundles, and roof accessories for a simple gable roof.",
    diagram: "roof",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      { id: "length", label: "Footprint length (along the ridge)", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "width", label: "Footprint width", type: "number", unit: "ft", min: 0, max: 120, step: 0.5 },
      { id: "overhang", label: "Overhang on each side", type: "number", unit: "in", min: 0, max: 36, step: 1 },
      { id: "pitch", label: "Pitch (rise per 12 in of run)", type: "number", unit: "in", min: 1, max: 18, step: 1 },
      {
        id: "wasteMode",
        label: "Waste",
        type: "select",
        options: [
          { value: "pitch", label: "Pitch-based, same as the estimate" },
          { value: "custom", label: "Enter my own" },
        ],
      },
      { ...waste, showWhen: { id: "wasteMode", value: "custom" } },
      { id: "bundlesPerSquare", label: "Bundles per square", type: "number", min: 1, max: 6, step: 1 },
    ],
    defaults: { length: 40, width: 28, overhang: 0, pitch: 6, wasteMode: "pitch", waste: 14, bundlesPerSquare: 3 },
    tips: [
      "Simple gable only: two planes from a rectangular footprint, the same assumption as the roofing estimate. Hips, valleys, and dormers need more waste, so switch to your own waste and raise it.",
      "The footprint is the outside of the walls. Add the overhang if your eaves and rakes stick out; 12 in is common, and the estimate itself does not add one.",
      "GAF says most 3-tab and architectural shingles come 3 bundles to a square, some lines are 4, and heavy specialty shingles can be 5. Check the wrapper and change bundles per square to match.",
      "Waste follows the estimate: 12% at 4/12 plus 1% for each inch of rise above that, so 14% at 6/12. GAF suggests 10–15% for trim and waste.",
    ],
    sections: [
      {
        heading: "Roof pitch calculator: how rise per 12 sets the roof area",
        paragraphs: [
          "Enter the rise per 12 inches of run and the calculator turns it into a pitch factor, √(rise² + 144) ÷ 12, then multiplies your footprint by that factor. At 4/12 the factor is about 1.054, at 6/12 about 1.118, and at 12/12 about 1.414. A steeper roof has more surface, and the estimate’s waste rule adds a point for each inch of rise above 4.",
        ],
      },
      {
        heading: "Shingle calculator: from squares to bundles",
        paragraphs: [
          "Roof area divided by 100 is the number of squares. Add waste, multiply by the bundles per square on the wrapper (3 for most 3-tab and architectural shingles, per GAF), and round up. Starter and ridge cap are separate bundles with their own coverage, so they get their own lines. A 2,000 sq ft roof worked out line by line, with the price of each line, is on [[guide:roof-replacement-cost-2000-sq-ft|the 2,000 sq ft roof sample job]].",
        ],
      },
    ],
    faq: [
      {
        question: "What is a roofing square?",
        answer: "100 square feet of roof surface. GAF’s guide divides the roof area by 100 for squares, then multiplies by the bundles per square on the shingle wrapper.",
      },
      {
        question: "How does pitch change the roof area?",
        answer: "The roof surface is the footprint times the pitch factor, √(rise² + 144) ÷ 12. At 6/12 the factor is about 1.118, so a 1,120 sq ft footprint is about 1,252 sq ft of roof.",
      },
      {
        question: "Is this a roof takeoff for a contractor?",
        answer: "No. It is a planning count for a simple gable. A roofer measures every plane, counts penetrations, and follows the shingle maker’s instructions and local code.",
      },
      {
        question: "Can I use this as a roof pitch calculator?",
        answer: "Partly. It converts a pitch you already know, such as 6/12, into the pitch factor and the roof area for a simple gable. It does not measure the pitch of your roof for you.",
      },
      {
        question: "How do I use this as a shingle calculator?",
        answer: "Enter the footprint, the pitch, and the bundles per square from the shingle wrapper, then read the Shingle bundles line. A 40 × 28 ft footprint at 6/12 with 3 bundles per square comes to 43 bundles with the pitch-based waste.",
      },
    ],
    projectTypes: ["roofing"],
    guideSlugs: ["gutter-cost-2000-sq-ft-house", "metal-roof-vs-shingles-cost", "what-to-look-for-in-a-roofing-quote", "roof-replacement-cost-2000-sq-ft", "permit-basics"],
    links: [
      { href: "/roofing-cost", label: "Roof replacement cost estimate" },
      { href: "/estimates?type=roofing", label: "Published roof replacement estimates" },
    ],
    workspaceType: "roofing",
    group: "framing",
    costPages: ["roofing"],
    related: ["siding-calculator", "lumber-calculator", "paint-calculator", "financing-calculator"],
    sources: ["gaf-bundles"],
  },
  {
    slug: "stair-calculator",
    kind: "stairs",
    name: "Stair calculator",
    title: "Stair calculator: risers and stringers",
    description:
      "Stair calculator for riser count and height, treads, total run, and stringer length from the total rise, with flags for common IRC R311.7 limits.",
    summary: "Equal risers, treads, run, and stringer length for a straight stair.",
    diagram: "stair",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      { id: "rise", label: "Total rise", type: "number", unit: "in", min: 1, max: 300, step: 0.25 },
      { id: "riser", label: "Target riser height", type: "number", unit: "in", min: 4, max: 9, step: 0.125 },
      { id: "tread", label: "Tread depth (unit run)", type: "number", unit: "in", min: 8, max: 14, step: 0.25 },
      { id: "width", label: "Stair width", type: "number", unit: "in", min: 24, max: 96, step: 1 },
      { id: "headroom", label: "Headroom (0 to skip)", type: "number", unit: "in", min: 0, max: 144, step: 1 },
      { id: "stringers", label: "Stringers", type: "number", min: 2, max: 8, step: 1 },
    ],
    defaults: { rise: 40, riser: 7.75, tread: 10, width: 36, headroom: 0, stringers: 3 },
    tips: [
      "Measure total rise from the finished surface at the bottom to the finished surface at the top, not from the framing.",
      "The riser count rounds up, so every riser comes out equal and no taller than your target. IRC R311.7 also limits the difference between the tallest and shortest riser in a flight to ⅜ in.",
      "The stringer length is along the slope. Buy the next stock length up so there is room to cut the top and bottom.",
      "This is a layout helper, not a code check. It does not design a landing, a winding stair, guards, or the stringer size. Local amendments and the building department have the last word.",
    ],
    sections: [
      {
        heading: "Stair stringer calculator: length and layout",
        paragraphs: [
          "The stringer is the sloped board that carries the treads, and its length is the hypotenuse of the total rise and the total run, √(rise² + run²). A 40 in rise with 6 risers has 5 treads of 10 in, a 50 in run, and a stringer of about 64 in, or 5.34 ft, so an 8 ft 2×12 is the shortest stock that fits.",
          "Use the riser height and the tread depth from the results to lay out each notch, and set the stringer count for the width of the stair and the tread material.",
        ],
      },
    ],
    faq: [
      {
        question: "What are the IRC limits for a house or deck stair?",
        answer: "The 2021 IRC, section R311.7, sets a maximum riser of 7¾ inches, a minimum tread depth of 10 inches, a minimum clear width of 36 inches, and a minimum headroom of 6 feet 8 inches. Your city may amend these, so check before you build.",
      },
      {
        question: "Why is there one fewer tread than risers?",
        answer: "The top floor or deck acts as the last step. A stair with 6 risers has 5 treads cut into the stringer.",
      },
      {
        question: "Does a deck stair need a permit?",
        answer: "Often, because the deck itself usually does. See the permit basics guide, and ask the building department whether stairs need guards and handrails at your height.",
      },
      {
        question: "How do I use this as a stair stringer calculator?",
        answer: "Enter the total rise, the tallest riser you want, and the tread depth. The results give the riser count and exact height, the number of treads, the total run, and the stringer length with a stock length to buy. The riser height and tread depth are the two numbers you lay out on each stringer.",
      },
    ],
    projectTypes: ["deck"],
    guideSlugs: ["deck-permit-guide", "permit-basics", "deck-boards-joists-and-cost", "wood-vs-composite-deck"],
    links: [
      { href: "/deck-building-cost", label: "Deck building cost" },
      { href: "/estimates?type=deck", label: "Published deck estimates" },
    ],
    workspaceType: "deck",
    group: "framing",
    costPages: ["deck"],
    related: ["deck-board-calculator", "lumber-calculator", "concrete-footing", "concrete-column"],
    sources: ["icc-irc-2021-essentials", "boulder-b32-stairs"],
  },
  {
    slug: "asphalt-calculator",
    kind: "asphalt",
    name: "Asphalt calculator",
    title: "Asphalt calculator for driveways",
    description:
      "Asphalt calculator for driveways: tons of hot mix from length, width, and compacted thickness at 145 lb per cubic foot, plus waste and a gravel base.",
    summary: "Asphalt tons and gravel base yards for a rectangular driveway.",
    diagram: "asphalt",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 400, step: 1 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 100, step: 0.5 },
      { id: "thickness", label: "Compacted thickness", type: "number", unit: "in", min: 1, max: 8, step: 0.5 },
      { id: "density", label: "Mix weight", type: "number", unit: "lb/ft³", min: 120, max: 165, step: 1 },
      waste,
      { id: "base", label: "Gravel base (0 to skip)", type: "number", unit: "in", min: 0, max: 18, step: 1 },
    ],
    defaults: { length: 50, width: 12, thickness: 2, density: 145, waste: 8, base: 6 },
    tips: [
      "The 2 in default and 145 lb per cubic foot match the asphalt driveway estimate. Some paving association guides call for 3 in of asphalt over a compacted gravel base; change the thickness to compare.",
      "145 lb per cubic foot is the compacted hot-mix weight the Iowa DOT manual gives, about 109 lb per square yard per inch. Ask the plant for its mix weight and type it in.",
      "Waste starts at 8%, the asphalt waste in the BuildItCost price file, so the tool and the estimate agree. Raise it for an uneven base or hand work at the edges.",
      "The 6 in gravel base is the same depth the driveway estimate uses. It is shown before compaction extra; the gravel calculator adds that and converts yards to tons.",
    ],
    faq: [
      {
        question: "How many tons of asphalt do I need for a driveway?",
        answer: "Tons = area in sq ft × (thickness in inches ÷ 12) × mix weight ÷ 2,000. A 50 × 12 ft drive at 2 in and 145 lb per cubic foot is 100 cubic feet, or 7.25 tons before waste.",
      },
      {
        question: "Why does the plant’s number differ?",
        answer: "Mixes weigh different amounts depending on the aggregate and how tightly they compact. The Iowa DOT manual puts compacted hot mix at about 145 lb per cubic foot. Use the plant’s figure when you have it.",
      },
      {
        question: "Is this a pavement design?",
        answer: "No. It turns the size and thickness you enter into tons. Soil, drainage, and traffic decide the thickness and base a paver will recommend.",
      },
    ],
    projectTypes: ["driveway"],
    guideSlugs: ["concrete-vs-asphalt-driveway", "gravel-driveway-cost"],
    links: [
      { href: "/driveway-cost", label: "Driveway cost" },
      { href: "/estimates?type=driveway", label: "Published driveway estimates" },
    ],
    workspaceType: "driveway",
    group: "landscaping",
    costPages: ["driveway"],
    related: ["gravel-calculator", "concrete-slab", "paver-calculator", "cubic-yard-converter"],
    sources: ["iowadot-hma-density", "homeguide-asphalt"],
  },
  {
    slug: "siding-calculator",
    kind: "siding",
    name: "Siding calculator",
    title: "Siding calculator",
    description:
      "Siding calculator for rectangular walls: net area, squares, housewrap, starter, trim, and nail boxes, with your openings subtracted and 10% waste added.",
    summary: "Siding squares and the trim, wrap, and nails that go with them.",
    diagram: "wall",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      { id: "length", label: "House length", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "width", label: "House width", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "height", label: "Wall height", type: "number", unit: "ft", min: 6, max: 30, step: 0.5 },
      { id: "openings", label: "Doors and windows to subtract", type: "number", unit: "sq ft", min: 0, max: 2000, step: 1 },
      waste,
    ],
    defaults: { length: 40, width: 28, height: 9, openings: 141, waste: 10 },
    tips: [
      "The 141 sq ft of openings in the example is the siding estimate’s rule for a 40 × 28 house: one 21 sq ft door plus a 15 sq ft window about every 18 ft of wall. The result shows that suggestion for your size; type your own measured openings instead.",
      "The Vinyl Siding Institute’s manual does not deduct ordinary windows and doors, and treats that as a waste allowance. Enter 0 openings to count that way.",
      "Waste is 10%, the figure on the vinyl and fiber-cement siding lines in the price file and the factor VSI adds to every material.",
      "Rectangular walls only. Gable triangles, dormers, soffit, and frieze are not in this count.",
    ],
    faq: [
      {
        question: "What is a square of siding?",
        answer: "100 square feet of wall. The Vinyl Siding Institute’s installation manual uses the same term for ordering.",
      },
      {
        question: "How much starter strip do I need?",
        answer: "Measure the linear feet around the entire base of the house, as the VSI manual says. For a rectangle that is the perimeter.",
      },
      {
        question: "Why is housewrap more than the siding?",
        answer: "Housewrap goes on the gross wall, behind the openings, before they are cut out. The siding line uses the net wall after openings.",
      },
    ],
    projectTypes: ["siding"],
    guideSlugs: ["2000-sq-ft-exterior-painting-cost", "what-to-look-for-in-a-siding-quote", "vinyl-vs-fiber-cement-siding-cost", "how-to-read-a-quote", "permit-basics"],
    links: [
      { href: "/siding-cost", label: "Siding replacement cost estimate" },
      { href: "/estimates?type=siding", label: "Published siding estimates" },
    ],
    workspaceType: "siding",
    group: "framing",
    costPages: ["siding"],
    related: ["roofing-calculator", "paint-calculator", "lumber-calculator", "financing-calculator"],
    sources: ["vsi-install-manual"],
  },
  {
    slug: "soil-calculator",
    kind: "soil",
    name: "Soil calculator",
    title: "Soil calculator: topsoil and garden soil",
    description:
      "Soil calculator for topsoil and garden soil: cubic yards and bag counts for a raised bed or garden bed from length, width, and depth, with extra added.",
    summary: "Yards and bags of soil for a raised bed or a garden bed.",
    diagram: "bed",
    updated: CALCULATOR_LINKS_UPDATED,
    fields: [
      {
        id: "bed",
        label: "Bed type",
        type: "select",
        options: [
          { value: "raised", label: "Raised bed" },
          { value: "garden", label: "Garden bed" },
        ],
      },
      { id: "length", label: "Length", type: "number", unit: "ft", min: 0, max: 200, step: 0.5 },
      { id: "width", label: "Width", type: "number", unit: "ft", min: 0, max: 80, step: 0.5 },
      {
        id: "depthPreset",
        label: "Soil depth",
        type: "select",
        options: [
          { value: "6", label: "6 in (minimum for a raised bed)" },
          { value: "8", label: "8 in" },
          { value: "11", label: "11 in (two 2×6 boards)" },
          { value: "12", label: "12 in (1 ft)" },
          { value: "custom", label: "Enter my own depth" },
        ],
      },
      { id: "depth", label: "Custom depth", type: "number", unit: "in", min: 0.5, max: 36, step: 0.5, showWhen: { id: "depthPreset", value: "custom" } },
      {
        id: "bagCuFt",
        label: "Bag size",
        type: "select",
        options: [
          { value: "0", label: "Buying bulk (no bags)" },
          { value: "1", label: "1 cubic foot" },
          { value: "1.25", label: "1.25 cubic feet" },
          { value: "1.5", label: "1.5 cubic feet" },
          { value: "2", label: "2 cubic feet" },
        ],
      },
      settling,
    ],
    defaults: { bed: "raised", length: 8, width: 4, depthPreset: "12", depth: 12, bagCuFt: "0", waste: 10 },
    tips: [
      "A 4 × 8 ft bed filled 1 foot deep is 32 cubic feet, or about 1.19 cubic yards. Mississippi State Extension works the same 4 × 8 × 1 example.",
      "Iowa State Extension says most plants need at least 6 to 12 inches of soil, and Mississippi State calls 6 inches the recommended minimum for a raised bed. Leave 1 to 2 inches at the top for mulch.",
      "Iowa State lists bagged soil in 1, 1.25, or 1.5 cubic foot bags, and Mississippi State counts a bed in 2 cubic foot bags. Pick the size printed on the bag you are buying; the count rounds up.",
      "Iowa State says bulk soil is typically sold by the cubic yard, with 27 cubic feet to the yard. Ask the yard whether the load is screened topsoil or a blended garden mix.",
      "The settling allowance opens at 10% and you can change it. David McDonald’s Healthy Soils notes, using slides from James Urban, list 10% of soil depth for a soil/sand/compost mix, 5% for sand lawn soils, and 10–15% for loam with a little compost.",
    ],
    faq: [
      {
        question: "How many cubic yards of soil do I need for a raised bed?",
        answer: "Multiply length, width, and soil depth in feet, then divide by 27. A 4 × 8 ft bed filled 12 inches deep is 4 × 8 × 1 = 32 cubic feet, or 1.19 cubic yards before the extra you add for settling.",
      },
      {
        question: "How many bags of soil is that?",
        answer: "Divide the cubic feet by the bag size printed on the bag. Iowa State Extension lists bagged soil in 1, 1.25, or 1.5 cubic foot bags. The 32 cubic feet above is 32 bags of 1 cubic foot, or 16 bags of 2 cubic feet, before extra.",
      },
      {
        question: "How is this different from the mulch calculator?",
        answer: "The volume math is the same: square feet times inches, divided by 324. This page starts from raised-bed depths, bag sizes that soil comes in, and a weight estimate for topsoil. The mulch calculator starts at 3 inches, the depth UF/IFAS recommends around established plants.",
      },
      {
        question: "Can I fill a raised bed with only topsoil?",
        answer: "Extension guidance differs. Iowa State suggests a mix such as equal parts topsoil, organic matter, and coarse sand, or about 70 percent topsoil and 30 percent compost. Mississippi State suggests a container growing mix. This calculator only counts volume.",
      },
      {
        question: "Why does the order add 10%?",
        answer: "That 10% is an editable default for settling, not a fixed rule for every soil. David McDonald’s Healthy Soils Part 2 lists anticipated settlement as 10% of soil depth for a soil/sand/compost mix, and the diagram calls the extra added soil to accommodate settlement. The same slide lists sand lawn soils at 5% and loam with a little compost at 10–15%. [[mcdonald-soil-settlement|Healthy Soils Part 2]]",
      },
    ],
    projectTypes: ["patio"],
    guideSlugs: ["mulch-and-topsoil-coverage"],
    workspaceType: "patio",
    group: "landscaping",
    costPages: ["patio", "retaining"],
    related: ["mulch-calculator", "gravel-calculator", "cubic-yard-converter", "paver-calculator"],
    sources: ["iastate-raised-bed-soil", "iastate-raised-bed-planters", "msu-raised-beds", "mcdonald-soil-settlement"],
  },
]

/** The four concrete tools lead the /tools index, in this order. */
/**
 * Calculators linked from a project's cost page and estimates: every tool whose costPages lists the type,
 * with the calculators built for that project first, then A to Z by name. Everything that lists calculators
 * for a project reads this, so adding a type to a tool's costPages is the only edit needed.
 */
export function toolSlugsForProject(type: ProjectType): string[] {
  const byName = (a: ToolDef, b: ToolDef) => a.name.localeCompare(b.name)
  const matches = toolList.filter((tool) => tool.costPages.includes(type))
  return [
    ...matches.filter((tool) => tool.workspaceType === type).sort(byName),
    ...matches.filter((tool) => tool.workspaceType !== type).sort(byName),
  ].map((tool) => tool.slug)
}

export const CONCRETE_TOOL_SLUGS = ["concrete-slab", "concrete-footing", "concrete-column", "concrete-post-holes"]

export function getTool(slug: string): ToolDef | undefined {
  return toolList.find((tool) => tool.slug === slug)
}
