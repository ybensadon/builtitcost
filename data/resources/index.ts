import { toolSlugsForProject } from "@/data/resources/tools"
import { PROJECT_TYPES, type ProjectType } from "@/lib/types"
import { projectMeta, type ProjectMeta } from "@/data/projects"
import { costGuides } from "@/data/resources/guides-cost"
import { planningGuides } from "@/data/resources/guides-planning"
import type { Checklist, GlossaryEntry, GuideDef } from "@/data/resources/types"

export const guideList: GuideDef[] = [...costGuides, ...planningGuides]

export function costHubsForGuide(guide: GuideDef): ProjectMeta[] {
  const seen = new Set<string>()
  const hubs: ProjectMeta[] = []
  for (const type of guide.projectTypes) {
    const project = projectMeta(type)
    if (seen.has(project.guideSlug)) continue
    seen.add(project.guideSlug)
    hubs.push(project)
  }
  return hubs
}


export function getGuide(slug: string): GuideDef | undefined {
  return guideList.find((guide) => guide.slug === slug)
}

export const glossary: GlossaryEntry[] = [
  { term: "Cubic yard", definition: "A volume 3 feet on each side, which is 27 cubic feet. Ready-mix, bulk gravel, and bulk mulch are ordered in yards. Divide cubic feet by 27." },
  { term: "Waste factor", definition: "An extra fraction added before you round up to a bag, box, or sheet. Ten percent waste on a volume means multiply by 1.10. It is not a second pad of the same size." },
  { term: "Short load", definition: "A ready-mix order smaller than a full truck. HomeGuide’s January 2026 concrete page treats under 10 cubic yards as a short load and adds $53 per yard." },
  { term: "Ready-mix", definition: "Concrete mixed at a plant and delivered in a truck. The full estimate uses it once a slab is about 2 cubic yards or more. Smaller pads stay in bags." },
  { term: "Bag yield", definition: "The wet volume one bag produces. QUIKRETE Concrete Mix No. 1101 lists about 0.60 cubic feet for 80 lb, 0.45 for 60 lb, and 0.30 for 40 lb." },
  { term: "Control joint", definition: "A groove cut into a slab so a crack has a place to go. QUIKRETE’s sheet says about 1 inch deep, every 6 to 8 feet." },
  { term: "Crusher run", definition: "Crushed stone mixed with fines so it packs. HomeGuide’s gravel driveway guide prices it as a base layer, separate from a rounded pea-gravel surface." },
  { term: "Joist", definition: "The repeated framing member under deck boards. This site spaces them 16 inches on center along the deck length and stocks each one to a common lumber length." },
  { term: "Thinset", definition: "The mortar that bonds tile. Custom VersaBond’s chart is a range of square feet per 50 lb bag and depends on the notch of the trowel." },
  { term: "Sanded grout", definition: "Cement grout with sand, for joints about 1/8 inch and wider. Polyblend’s data sheet is the coverage chart the tile calculator uses." },
  { term: "Polymeric sand", definition: "Joint sand with a binder that sets after you wet it. Techniseal RG+ publishes different coverage for narrow and wide joints." },
  { term: "Refacing", definition: "New doors, drawer fronts, and a skin on the cabinet boxes you keep. HomeGuide prices it as a kitchen total, not as new boxes." },
  { term: "Wear layer", definition: "The clear top of luxury vinyl. This site’s price file labels LVP tiers by mils. A cost page that quotes thickness in tens of millimeters is not used as a spec here." },
  { term: "LVP", definition: "Luxury vinyl plank. HomeGuide’s flooring guide and its vinyl guide both put installed LVP at $4–$16 per square foot. Laminate and hardwood do not share that agreement." },
  { term: "Takeoff", definition: "A materials list: measured quantities, waste on each line, and the packages you would buy. This site says “materials list” for the same thing. A takeoff is not a contractor bid." },
]

export const checklists: Checklist[] = [
  {
    slug: "before-you-order",
    title: "Before you order materials",
    intro: "A count is only useful if the thing you measured is the thing you will build.",
    items: [
      { title: "Write the dimensions in the units the supplier uses", detail: "Yards for a truck or a mulch pile, bags only after you divide by the yield on the bag, square feet for stone and flooring." },
      { title: "Add waste once", detail: "The calculator already adds the percent you type and then rounds up. Do not add another 10 percent on the phone with the yard." },
      { title: "Match the product to the chart", detail: "Bag yields are QUIKRETE No. 1101. Thinset is VersaBond’s trowel chart. Grout is Polyblend’s tile-and-joint row. A different brand needs the number on its own sheet." },
      { title: "Separate the truck ticket from the installed price", detail: "HomeGuide’s concrete page prices a yard delivered. Its patio pages price a finished surface. They are not interchangeable." },
      { title: "Keep labor off the material list", detail: "A BuildItCost estimate does this on purpose. A contractor quote should show labor as its own line so you can see which one moved." },
    ],
  },
  {
    slug: "permit-packet",
    title: "What to gather before a permit question",
    intro: "Cities do not share a rule. Portland and Nashville already disagree about a wood fence. Arrive with a drawing, not a national average.",
    items: [
      { title: "A site plan", detail: "Property lines, the street, and the new work drawn to scale. Portland’s fence packet asks for this, plus a north arrow and the distances to buildings." },
      { title: "The height, measured their way", detail: "Portland measures from the ground at the post to the top of any lattice. Nashville measures from the finished grade on the side with the greatest exposure." },
      { title: "The footing or slab size", detail: "Use the calculators for volume. The city still decides whether that footing is deep enough." },
      { title: "Who is allowed to do the work", detail: "Portland’s page says a contractor needs an Oregon CCB license on the application, and that a homeowner may not do the electrical work." },
      { title: "A fee range, labeled as someone else’s", detail: "HomeGuide’s notes run from about $40 to a few hundred dollars depending on the project. Your invoice is the city’s, not that range." },
    ],
  },
  {
    slug: "quote-check",
    title: "Quote checklist",
    intro: "Compare three bids only after they describe the same job. The how-to-read-a-quote guide is the longer version.",
    items: [
      { title: "Same quantities", detail: "Posts, yards, sheets, or square feet should be close to the calculator. A big gap is a different scope." },
      { title: "Materials and labor split", detail: "HomeGuide’s deck page splits pine into a material band and a labor band. Ask for the same split." },
      { title: "Waste and short loads named", detail: "Concrete guidance is 5–10 percent extra. Loads under 10 yards pick up a short-load adder on the HomeGuide yard page." },
      { title: "Exclusions in writing", detail: "Old fence removal, furniture, a sink reconnect, and haul-away change the number if they are missing." },
      { title: "Payment schedule", detail: "The hiring notes on the cost pages say not to pay the last dollar before the work is finished. This site does not send your contact details to a lead marketplace." },
    ],
  },
]

/** Guides to link from each project's cost page and estimates. */
const projectGuides: Record<ProjectType, string[]> = {
  kitchen: ["10x10-kitchen-remodel-cost", "what-to-look-for-in-a-kitchen-remodel-quote", "kitchen-remodel-cost-breakdown", "countertop-cost-by-material", "cabinet-refacing-vs-new-doors", "plan-a-countertop-swap"],
  bathroom: ["what-to-look-for-in-a-plumbing-quote", "tub-to-shower-conversion-cost", "what-to-look-for-in-a-bathroom-remodel-quote", "bathroom-remodel-cost-breakdown", "lvp-vs-laminate-vs-hardwood", "interior-paint-planning", "how-to-read-a-quote"],
  flooring: ["cost-to-carpet-a-12x12-room", "500-sq-ft-tile-floor-cost", "what-to-look-for-in-a-flooring-quote", "1000-sq-ft-lvp-flooring-cost", "lvp-vs-laminate-vs-hardwood", "how-to-read-a-quote"],
  painting: ["2000-sq-ft-exterior-painting-cost", "what-to-look-for-in-a-painting-quote", "1500-sq-ft-interior-painting-cost", "interior-painting-cost-by-room", "interior-paint-planning", "drywall-cost-and-quantities"],
  drywall: ["what-to-look-for-in-a-drywall-quote", "cost-to-drywall-a-12x12-room", "drywall-cost-and-quantities", "interior-paint-planning"],
  deck: ["deck-permit-guide", "12x16-deck-cost", "what-to-look-for-in-a-deck-quote", "wood-vs-composite-deck", "deck-boards-joists-and-cost"],
  roofing: ["metal-roof-vs-shingles-cost", "roof-replacement-cost-2000-sq-ft", "what-to-look-for-in-a-roofing-quote", "how-to-read-a-quote", "permit-basics"],
  basement: ["1000-sq-ft-attic-insulation-cost", "cost-to-add-a-bathroom-in-basement", "1000-sq-ft-basement-finishing-cost", "basement-finishing-permit-and-code-guide", "drywall-cost-and-quantities", "permit-basics", "basement-egress-window-cost"],
  fence: ["200-ft-chain-link-fence-cost", "what-to-look-for-in-a-fence-quote", "wood-fence-cost-per-foot", "plan-a-wood-fence", "permit-basics"],
  concrete: ["24x24-garage-cost", "40x60-concrete-slab-cost", "what-to-look-for-in-a-concrete-quote", "20x20-concrete-slab-cost", "concrete-slab-and-gazebo-pad", "shed-foundation-cost", "concrete-cost-per-yard", "bags-vs-ready-mix", "concrete-patio-cost"],
  patio: ["12x12-paver-patio-cost", "concrete-vs-pavers", "concrete-patio-cost", "paver-base-sand-and-cost"],
  counters: ["quartz-vs-granite-cost", "countertop-cost-by-material", "plan-a-countertop-swap"],
  cabinets: ["cabinet-refacing-vs-new-doors", "plan-a-countertop-swap"],
  backsplash: ["500-sq-ft-tile-floor-cost", "10x10-kitchen-remodel-cost", "plan-a-countertop-swap", "countertop-cost-by-material"],
  vanity: ["what-to-look-for-in-a-plumbing-quote", "tub-to-shower-conversion-cost", "bathroom-remodel-cost-breakdown", "countertop-cost-by-material", "how-to-read-a-quote"],
  decking: ["what-to-look-for-in-a-deck-quote", "deck-boards-joists-and-cost", "wood-vs-composite-deck"],
  gutters: ["gutter-cost-2000-sq-ft-house", "how-to-read-a-quote", "permit-basics"],
  siding: ["2000-sq-ft-exterior-painting-cost", "what-to-look-for-in-a-siding-quote", "vinyl-vs-fiber-cement-siding-cost", "how-to-read-a-quote", "permit-basics"],
  windows: ["10-window-replacement-cost", "interior-paint-planning", "how-to-read-a-quote", "basement-egress-window-cost"],
  driveway: ["gravel-driveway-cost", "concrete-vs-asphalt-driveway", "what-to-look-for-in-a-concrete-quote", "concrete-cost-per-yard", "concrete-patio-cost"],
  retaining: ["what-to-look-for-in-a-retaining-wall-quote", "retaining-wall-permit-guide", "retaining-wall-cost-by-material", "concrete-cost-per-yard", "permit-basics"],
  shed: ["24x24-garage-cost", "12x16-shed-cost", "shed-foundation-cost", "shed-cost-by-build-type", "concrete-slab-and-gazebo-pad", "bags-vs-ready-mix"],
  closet: ["drywall-cost-and-quantities", "interior-paint-planning"],
  laundry: ["lvp-vs-laminate-vs-hardwood", "interior-paint-planning"],
  office: ["interior-paint-planning", "drywall-cost-and-quantities"],
  addition: ["12x12-room-addition-cost", "200-amp-panel-upgrade-cost", "what-to-look-for-in-an-electrical-quote", "3-ton-heat-pump-replacement-cost", "what-to-look-for-in-an-hvac-quote", "permit-basics", "drywall-cost-and-quantities", "how-to-read-a-quote", "basement-egress-window-cost", "hvac-replacement-cost-by-system"],
}

/**
 * Calculators and guides linked from a project's cost page and its estimates. The calculators come from
 * each tool's costPages in tools.ts, so the list cannot drift from the tool data.
 */
export const projectResources = Object.fromEntries(
  PROJECT_TYPES.map((type) => [type, { tools: toolSlugsForProject(type), guides: projectGuides[type] }]),
) as Record<ProjectType, { tools: string[]; guides: string[] }>
