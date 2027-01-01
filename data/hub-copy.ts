import type { ProjectType } from "@/lib/types"
import type { Block } from "@/data/resources/types"
import { laundryBlocks, laundryFaqs, retainingBlocks, retainingFaqs, slabBlocks, slabFaqs } from "@/data/hub-published"

export interface HubFaq {
  question: string
  answer: string
}

export interface HubCopy {
  /** Omitted when the page leads with `blocks` and keeps the materials list as the next section. */
  heading?: string
  paragraphs?: string[]
  faqs?: HubFaq[]
  /** Published-range sections, rendered above the materials list. */
  blocks?: Block[]
  materialsHeading?: string
  materialsIntro?: string
}

/** Optional first-screen copy on cost hubs. Figures come from existing guides and sources. */
export const hubCopy: Partial<Record<ProjectType, HubCopy>> = {
  patio: {
    heading: "Paver patio cost per square foot",
    paragraphs: [
      "Published installed ranges for a paver patio are $10–$17 per square foot on HomeGuide’s December 23, 2025 patio guide, or $10–$30 on its July 10, 2025 concrete patio guide. The $10 floor is shared. The ceiling is not. Those figures are on [[guide:concrete-vs-pavers]], which also lists paver materials at $4–$7 per square foot and labor at $6–$10 on the December page.",
      "This list covers materials. It itemizes pavers, a gravel base, bedding sand, and joint sand for a rectangle, at this site’s file prices. Labor is $6–$10 per sq ft from HomeGuide's December 23, 2025 patio guide. That materials subtotal is not the same number as the installed $10–$17 or $10–$30 ranges. For poured concrete instead, see [[guide:concrete-patio-cost]]. How the base is built is on [[guide:paver-base-sand-and-cost]]. Slab cost by size is on [[hub:concrete-slab-cost|concrete slab cost]]. Building a retaining wall? See [[hub:retaining-wall-cost|retaining wall cost per square foot]]. One 12x12 patio priced line by line is [[guide:12x12-paver-patio-cost|the 12x12 paver patio sample job]].",
    ],
    faqs: [
      {
        question: "How much does a paver patio cost per square foot?",
        answer:
          "HomeGuide’s December 23, 2025 patio guide lists brick or concrete pavers at $10–$17 per square foot installed. Its July 10, 2025 concrete patio guide lists a paver patio at $10–$30. Materials on the December page are $4–$7 per square foot, and labor is $6–$10. This page prices the pavers, gravel, and sand as a materials list, which is not the installed range.",
      },
      {
        question: "How much does a paver patio cost compared with concrete?",
        answer:
          "On the two HomeGuide patio pages, poured or plain concrete is the lower band: $4–$12 or $5–$15 per square foot installed. Pavers start at $10 and run to $17 or $30, depending on the page. The side-by-side, including a 12×14 example, is on the [[guide:concrete-vs-pavers]] guide.",
      },
    ],
  },
  driveway: {
    heading: "Asphalt vs. concrete, and the gravel split",
    paragraphs: [
      "HomeGuide’s asphalt guide prices a standard driveway at $5–$12+ per square foot installed and a concrete driveway at $6–$15. The side-by-side, including why gravel appears as both $1–$3 and $4–$10, is on [[guide:concrete-vs-asphalt-driveway|asphalt vs concrete driveway]]. Ready-mix yards stay on [[guide:concrete-cost-per-yard]]. Slab cost by size is on [[hub:concrete-slab-cost|concrete slab cost]]. Building a retaining wall beside the drive? See [[hub:retaining-wall-cost|retaining wall cost per square foot]].",
      "This page prices a driveway, installed, with materials and labor. For a patio rather than a drive, see [[guide:concrete-patio-cost]] and the [[hub:paver-patio-cost]] installed estimate. For a concrete drive, [[guide:what-to-look-for-in-a-concrete-quote|the lines a concrete bid should show]] include removal, grading, and thickness.",
      "HomeGuide's June 3, 2025 concrete driveway guide prices labor at $3–$7 per sq ft. The labor range on this page is the tighter planning band.",
    ],
  },
  concrete: {
    blocks: slabBlocks,
    heading: "From a truck ticket to a patio or drive",
    paragraphs: [
      "This page prices a rectangular slab, installed, with materials and labor. The list below prices the concrete, base, and forms. Labor is $3–$5 per sq ft from HomeGuide's February 3, 2026 concrete slab guide, including the forms. For the installed price, use the ranges above. Installed patio ranges, and the gap between a truck ticket and a finished patio, are on [[guide:concrete-patio-cost]]. Driveway surface comparisons, including asphalt against a concrete drive, are on [[guide:concrete-vs-asphalt-driveway|asphalt vs concrete driveway]]. The yard price itself is on [[guide:concrete-cost-per-yard]]. Building a retaining wall on the same site? See [[hub:retaining-wall-cost|retaining wall cost per square foot]]. A slab under a shed, compared with a gravel shed pad, blocks, and pavers, is on [[guide:shed-foundation-cost|shed foundation cost]]. Holding a contractor's bid for a slab, patio, or drive? See [[guide:what-to-look-for-in-a-concrete-quote|what to look for in a concrete quote]]. One 40x60 shop slab at 6 inches is [[guide:40x60-concrete-slab-cost|the 40x60 concrete slab sample job]]. A 24x24 garage on a slab is [[guide:24x24-garage-cost|the 24x24 garage sample job]].",
    ],
    faqs: slabFaqs,
    materialsIntro: "The list below prices the concrete, base, and forms only. For the installed price, use the ranges above.",
  },
  laundry: {
    blocks: laundryBlocks,
    faqs: laundryFaqs,
    materialsHeading: "A materials list for a basic refresh",
    materialsIntro:
      "The list below covers materials for a refresh with a utility sink, a short cabinet run, waterproof flooring, and paint. Appliances are not in it. Labor and permits are separate. BuildItCost’s figures on this page are planning estimates, not quotes.",
  },
  retaining: {
    blocks: retainingBlocks,
    faqs: retainingFaqs,
    materialsHeading: "A materials list for a straight garden wall",
    materialsIntro:
      "The list below prices the block, cap, drain pipe, gravel, and fabric only, for a straight wall under 4 feet. Labor, excavation, footing, and permits are separate. BuildItCost’s own figures here are planning estimates, not quotes. Before signing a bid for the items this list leaves out, use [[guide:what-to-look-for-in-a-retaining-wall-quote|this retaining wall quote checklist]].",
  },
  deck: {
    heading: "A new deck, or new boards on the old frame",
    paragraphs: [
      "This page prices a new deck, installed: boards, joists, hardware, and labor. It prices a new deck, not replacement boards on a frame you already have. If you are replacing boards on an existing frame, use [[hub:deck-board-cost]]. Published installed ranges for pine, cedar, and composite are on [[guide:wood-vs-composite-deck]] and [[guide:deck-boards-joists-and-cost]]. Footings under the posts are on [[hub:concrete-slab-cost|concrete slab cost]]. Building a retaining wall at the grade change? See [[hub:retaining-wall-cost|retaining wall cost per square foot]]. What a deck bid should itemize is on [[guide:what-to-look-for-in-a-deck-quote]]. For one complete build, see the [[guide:12x16-deck-cost|12x16 deck sample job]]. Whether a deck needs a permit is on [[guide:deck-permit-guide|the deck permit guide]].",
    ],
  },
  decking: {
    heading: "Replacing deck boards on an existing frame",
    paragraphs: [
      "This page prices new boards on a frame you already have. It does not price a new deck. For a new deck, including joists and posts, use [[hub:deck-building-cost]]. Published installed ranges, and a 16×12 board count, are on [[guide:deck-boards-joists-and-cost]]. If the frame also needs replacing, compare that repair with [[guide:12x16-deck-cost|the cost of building a new 12x16 deck]].",
    ],
  },
  kitchen: {
    heading: "Kitchen, counters, and cabinets",
    paragraphs: [
      "This page itemizes a kitchen remodel. Installed countertop prices by material are on [[guide:countertop-cost-by-material]]. Refacing versus new doors is on [[guide:cabinet-refacing-vs-new-doors]]. Matching materials lists are [[hub:countertop-replacement-cost]], [[hub:cabinet-refacing-cost]], [[hub:tile-backsplash-cost]], and [[hub:flooring-cost]].",
      "To add labor adjusted by state, permits, and a 5% contingency to this materials list, use the [[tool:kitchen-remodel-cost-calculator|kitchen remodel cost calculator]]. Paying for the remodel? See the [[tool:financing-calculator|home improvement loan calculator]].",
    ],
  },
  counters: {
    heading: "Countertop materials, and the kitchen around them",
    paragraphs: [
      "This page prices a countertop replacement, installed, with materials and labor. Installed prices by material, including prefab tops, are on [[guide:countertop-cost-by-material]]. For a whole kitchen, use [[hub:kitchen-remodel-cost]]. Cabinet doors and refacing are on [[hub:cabinet-refacing-cost]] and [[guide:cabinet-refacing-vs-new-doors]]. Quartz versus granite installed cost is on [[guide:quartz-vs-granite-cost]].",
    ],
  },
  bathroom: {
    heading: "Bathroom remodel, and the rooms next to it",
    paragraphs: [
      "This page itemizes a bathroom remodel. Flooring comparisons are on [[guide:lvp-vs-laminate-vs-hardwood]]. Paint planning is on [[guide:interior-paint-planning]]. A vanity materials list is on [[hub:vanity-replacement-cost]]. Related: [[hub:laundry-room-cost|laundry room renovation cost]]. Paying for the remodel? See the [[tool:financing-calculator|home improvement loan calculator]]. A tub replaced with a walk-in shower is [[guide:tub-to-shower-conversion-cost|the tub to shower conversion sample job]]. Adding a bathroom in a basement is [[guide:cost-to-add-a-bathroom-in-basement]].",
    ],
  },
  flooring: {
    heading: "Flooring materials, and where they land",
    paragraphs: [
      "This page itemizes field material, underlayment, and baseboard. The published LVP, laminate, and hardwood ranges, including where two HomeGuide pages disagree, are on [[guide:lvp-vs-laminate-vs-hardwood]]. Those floors also show up in [[hub:kitchen-remodel-cost]], [[hub:bathroom-remodel-cost]], and [[hub:basement-finishing-cost]]. Tiling or re-flooring a laundry room? See [[hub:laundry-room-cost|laundry room renovation cost]]. One 12x12 carpet room is [[guide:cost-to-carpet-a-12x12-room|the 12x12 carpet sample job]]. One 500 sq ft tile floor is [[guide:500-sq-ft-tile-floor-cost|the 500 sq ft tile sample job]]. What a flooring bid should itemize is on [[guide:what-to-look-for-in-a-flooring-quote]].",
      "HomeGuide's February 5, 2026 flooring installation guide lists engineered wood at $2–$9 per sq ft for material and $7–$20 installed, so the labor residual is $5–$11 per sq ft. The workspace flooring estimate keeps its tighter planning labor band.",
    ],
  },
  painting: {
    heading: "Interior paint, and the walls under it",
    paragraphs: [
      "This page prices interior painting, installed, with materials and labor. Coverage and room ranges are on [[guide:interior-paint-planning]]. If the walls are new or patched first, see [[guide:drywall-cost-and-quantities|drywall cost]] and [[hub:drywall-cost]]. Painting new drywall is the usual next step after that guide. Painting a laundry room? See [[hub:laundry-room-cost|laundry room renovation cost]]. What a painting bid should itemize is on [[guide:what-to-look-for-in-a-painting-quote]]. Exterior paint for a 2,000 sq ft house is [[guide:2000-sq-ft-exterior-painting-cost|the 2,000 sq ft exterior painting sample job]].",
      "HomeGuide's February 6, 2026 guide prices painting labor at $1–$3 per sq ft of surface. The workspace painting estimate keeps its tighter planning labor band.",
    ],
  },
  drywall: {
    heading: "Drywall quantities, then paint",
    paragraphs: [
      "This page prices drywall, installed, with materials and labor. For what drywall costs installed, per sheet and per room, see [[guide:drywall-cost-and-quantities]]. Paint follows on [[hub:interior-painting-cost]] and [[guide:interior-paint-planning]]. In a basement, see also [[hub:basement-finishing-cost]] and [[guide:basement-egress-window-cost]]. One 12x12 room priced line by line is [[guide:cost-to-drywall-a-12x12-room|the 12x12 drywall sample job]]. What a drywall bid should itemize is on [[guide:what-to-look-for-in-a-drywall-quote]].",
      "HomeGuide's September 8, 2025 drywall guide prices labor and finishing at $1.00–$2.70 per sq ft. The labor range on this page is the tighter planning band.",
    ],
  },
  basement: {
    heading: "Finishing a basement, including the egress line",
    paragraphs: [
      "This page itemizes a basement finish. The egress window, well, and permit line is a separate job, priced on [[guide:basement-egress-window-cost]]. Drywall and paint lists are on [[hub:drywall-cost]] and [[hub:interior-painting-cost]]. A laundry in the basement is on [[hub:laundry-room-cost|laundry room renovation cost]]. Paying for the finish? See the [[tool:financing-calculator|home improvement loan calculator]]. Adding a bathroom is [[guide:cost-to-add-a-bathroom-in-basement|the basement bathroom sample job]]. Attic insulation for 1,000 sq ft is [[guide:1000-sq-ft-attic-insulation-cost|the 1,000 sq ft attic insulation sample job]].",
    ],
  },
  roofing: {
    heading: "Roof replacement, and how to check a bid",
    paragraphs: [
      "This page is the roof replacement cost estimator. Count squares in the [[tool:roofing-calculator|roofing calculator]]. For one roof priced line by line, see the [[guide:roof-replacement-cost-2000-sq-ft|2,000 sq ft roof replacement sample job]]. What the contractor's bid should itemize is on [[guide:what-to-look-for-in-a-roofing-quote]]. Metal versus shingles on the same 2,000 sq ft roof is on [[guide:metal-roof-vs-shingles-cost]]. Attic insulation for 1,000 sq ft is [[guide:1000-sq-ft-attic-insulation-cost|the 1,000 sq ft attic insulation sample job]].",
    ],
  },
  gutters: {
    heading: "Gutters, both eaves",
    paragraphs: [
      "This page prices gutters, installed, with materials and labor, for both eaves of a simple house. One 2,000 sq ft house, about 180 linear feet of aluminum, is [[guide:gutter-cost-2000-sq-ft-house|the 2,000 sq ft gutter sample job]].",
    ],
  },
  addition: {
    heading: "Adding floor area",
    paragraphs: [
      "This page prices a room addition, installed, with materials and labor. A laundry room that already exists is a different job: [[hub:laundry-room-cost|laundry room renovation cost]]. Paying for an addition? See the [[tool:financing-calculator|home addition loan calculator]]. One 12x12 addition priced line by line is [[guide:12x12-room-addition-cost|the 12x12 room addition sample job]].",
    ],
  },
  fence: {
    heading: "A fence, and the wall beside it",
    paragraphs: [
      "This page prices a wood fence, installed, with materials and labor. Labor is $15–$20 per linear foot from HomeGuide's December 22, 2025 wood fence guide, the privacy-fence column for fences up to 6 feet. Building a retaining wall? See [[hub:retaining-wall-cost|retaining wall cost per square foot]]. What a fence bid should itemize is on [[guide:what-to-look-for-in-a-fence-quote]]. A 200 ft chain-link run is [[guide:200-ft-chain-link-fence-cost|the 200 ft chain link sample job]].",
    ],
  },
  vanity: {
    heading: "A vanity, and the laundry next door",
    paragraphs: [
      "This page prices a vanity replacement, installed, with materials and labor. Related: [[hub:laundry-room-cost|laundry room renovation cost]]. A tub replaced with a walk-in shower is [[guide:tub-to-shower-conversion-cost|the tub to shower conversion sample job]].",
    ],
  },
  closet: {
    heading: "A closet system, and the laundry next to it",
    paragraphs: [
      "This page prices a closet system, installed, with materials and labor. Related: [[hub:laundry-room-cost|laundry room renovation cost]] and [[guide:drywall-cost-and-quantities|drywall cost]].",
    ],
  },
  siding: {
    heading: "Siding materials",
    paragraphs: [
      "This page prices siding, installed, with materials and labor. Count the squares in the [[tool:siding-calculator|siding calculator]]. What a siding bid should itemize is on [[guide:what-to-look-for-in-a-siding-quote]]. Exterior paint for a 2,000 sq ft house is [[guide:2000-sq-ft-exterior-painting-cost|the 2,000 sq ft exterior painting sample job]].",
      "HomeGuide's October 29, 2025 siding guide prices labor at $2–$6 per sq ft. The labor range on this page is the tighter planning band.",
    ],
  },
  windows: {
    heading: "Window units, foam, and drip cap",
    paragraphs: [
      "This page prices replacement windows or patio doors, installed, with materials and labor. One job of 10 double-hung windows is [[guide:10-window-replacement-cost|the 10 window replacement sample job]].",
      "HomeGuide's February 5, 2026 window replacement guide prices labor at $100–$500 per window. The labor range on this page is the tighter planning band.",
    ],
  },
  shed: {
    heading: "A shed, and the slab under it",
    paragraphs: [
      "This page prices a shed, installed, with materials and labor. Slab cost by size, including a shed foundation, is on [[hub:concrete-slab-cost|concrete slab cost]]. Gravel pad, block, pier, and slab prices side by side, with the site prep, are on [[guide:shed-foundation-cost|what a shed foundation costs]]. One 12x16 shed priced line by line is [[guide:12x16-shed-cost|the 12x16 shed sample job]]. A 24x24 detached garage is [[guide:24x24-garage-cost|the 24x24 garage sample job]].",
    ],
  },
}
