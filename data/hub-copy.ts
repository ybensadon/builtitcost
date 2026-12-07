import type { ProjectType } from "@/lib/types"

export interface HubFaq {
  question: string
  answer: string
}

export interface HubCopy {
  heading: string
  paragraphs: string[]
  faqs?: HubFaq[]
}

/** Optional first-screen copy on cost hubs. Figures come from existing guides and sources. */
export const hubCopy: Partial<Record<ProjectType, HubCopy>> = {
  patio: {
    heading: "Paver patio cost per square foot",
    paragraphs: [
      "Published installed ranges for a paver patio are $10–$17 per square foot on HomeGuide’s December 23, 2025 patio guide, or $10–$30 on its July 10, 2025 concrete patio guide. The $10 floor is shared. The ceiling is not. Those figures are on [[guide:concrete-vs-pavers]], which also lists paver materials at $4–$7 per square foot and labor at $6–$10 on the December page.",
      "This page is a materials list, not an installed bid. It itemizes pavers, a gravel base, bedding sand, and joint sand for a rectangle, at this site’s file prices. That materials-only subtotal is not the same number as the installed $10–$17 or $10–$30 ranges. For poured concrete instead, see [[guide:concrete-patio-cost]]. How the base is built is on [[guide:paver-base-sand-and-cost]].",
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
      "HomeGuide’s asphalt guide prices a standard driveway at $5–$12+ per square foot installed and a concrete driveway at $6–$15. The side-by-side, including why gravel appears as both $1–$3 and $4–$10, is on [[guide:concrete-vs-asphalt-driveway]]. Ready-mix yards stay on [[guide:concrete-cost-per-yard]].",
      "This page is a materials list for a concrete or asphalt rectangle plus the gravel under it. For a patio rather than a drive, see [[guide:concrete-patio-cost]] and the [[hub:paver-patio-cost]] materials list.",
    ],
  },
  concrete: {
    heading: "From a truck ticket to a patio or drive",
    paragraphs: [
      "This page prices a rectangular slab as a materials list. Installed patio ranges, and the gap between a truck ticket and a finished patio, are on [[guide:concrete-patio-cost]]. Driveway surface comparisons are on [[guide:concrete-vs-asphalt-driveway]]. The yard price itself is on [[guide:concrete-cost-per-yard]].",
    ],
  },
  deck: {
    heading: "A new deck, or new boards on the old frame",
    paragraphs: [
      "This page is a materials list for a new deck — boards, joists, and hardware. If you are replacing boards on an existing frame, use [[hub:deck-board-cost]]. Published installed ranges for pine, cedar, and composite are on [[guide:wood-vs-composite-deck]] and [[guide:deck-boards-joists-and-cost]].",
    ],
  },
  decking: {
    heading: "Replacing deck boards on an existing frame",
    paragraphs: [
      "This page itemizes new boards, fasteners, and related materials on a frame you already have. For a new deck, including joists and posts, use [[hub:deck-building-cost]]. Published installed ranges, and a 16×12 board count, are on [[guide:deck-boards-joists-and-cost]].",
    ],
  },
  kitchen: {
    heading: "Kitchen, counters, and cabinets",
    paragraphs: [
      "This page itemizes a kitchen remodel. Installed countertop prices by material are on [[guide:countertop-cost-by-material]]. Refacing versus new doors is on [[guide:cabinet-refacing-vs-new-doors]]. Matching materials lists are [[hub:countertop-replacement-cost]], [[hub:cabinet-refacing-cost]], [[hub:tile-backsplash-cost]], and [[hub:flooring-cost]].",
      "To add labor adjusted by state, permits, and a 5% contingency to this materials list, use the [[tool:kitchen-remodel-cost-calculator|kitchen remodel cost calculator]].",
    ],
  },
  counters: {
    heading: "Countertop materials, and the kitchen around them",
    paragraphs: [
      "This page is a materials list for the top only. Installed prices by material, including prefab tops, are on [[guide:countertop-cost-by-material]]. For a whole kitchen, use [[hub:kitchen-remodel-cost]]. Cabinet doors and refacing are on [[hub:cabinet-refacing-cost]] and [[guide:cabinet-refacing-vs-new-doors]].",
    ],
  },
  bathroom: {
    heading: "Bathroom remodel, and the rooms next to it",
    paragraphs: [
      "This page itemizes a bathroom remodel. Flooring comparisons are on [[guide:lvp-vs-laminate-vs-hardwood]]. Paint planning is on [[guide:interior-paint-planning]]. A vanity materials list is on [[hub:vanity-replacement-cost]].",
    ],
  },
  flooring: {
    heading: "Flooring materials, and where they land",
    paragraphs: [
      "This page itemizes field material, underlayment, and baseboard. The published LVP, laminate, and hardwood ranges, including where two HomeGuide pages disagree, are on [[guide:lvp-vs-laminate-vs-hardwood]]. Those floors also show up in [[hub:kitchen-remodel-cost]], [[hub:bathroom-remodel-cost]], and [[hub:basement-finishing-cost]].",
    ],
  },
  painting: {
    heading: "Interior paint, and the walls under it",
    paragraphs: [
      "This page is a materials list for interior paint. Coverage and room ranges are on [[guide:interior-paint-planning]]. If the walls are new or patched first, see [[guide:drywall-cost-and-quantities]] and [[hub:drywall-cost]].",
    ],
  },
  drywall: {
    heading: "Drywall quantities, then paint",
    paragraphs: [
      "This page itemizes sheets and mud. Installed ranges and sheet coverage are on [[guide:drywall-cost-and-quantities]]. Paint follows on [[hub:interior-painting-cost]] and [[guide:interior-paint-planning]]. In a basement, see also [[hub:basement-finishing-cost]] and [[guide:basement-egress-window-cost]].",
    ],
  },
  basement: {
    heading: "Finishing a basement, including the egress line",
    paragraphs: [
      "This page itemizes a basement finish. The egress window, well, and permit line is a separate job, priced on [[guide:basement-egress-window-cost]]. Drywall and paint lists are on [[hub:drywall-cost]] and [[hub:interior-painting-cost]].",
    ],
  },
}
