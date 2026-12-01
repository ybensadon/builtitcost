import type { ProjectType } from "@/lib/types"

export type Difficulty = "Easy" | "Moderate" | "Hard"

export interface DifficultyRating {
  level: Difficulty
  /** Dots filled out of 3. Easy 1, Moderate 2, Hard 3. */
  dots: 1 | 2 | 3
  /**
   * One sentence from the existing plan copy. Not a survey and not a statistic.
   * The rating itself is an editorial read of that copy: permit load, height, and whether the plan already asks for a helper.
   */
  note: string
  /** Where the note comes from, so the rating can be checked. */
  basis: string
}

/**
 * Difficulty is not in the price file. Each note quotes or paraphrases an existing
 * plan, permit, or timeline sentence. Easy means a finish swap the plan already
 * calls "usually none" for permits. Moderate means a straightforward build that
 * still wants a second person or a local check. Hard means structure, a wet wall,
 * height, or a permit the plan treats as expected.
 */
export const difficulty: Record<ProjectType, DifficultyRating> = {
  painting: {
    level: "Easy",
    dots: 1,
    note: "Interior painting rarely needs a permit.",
    basis: "plans.painting permits: Usually none.",
  },
  flooring: {
    level: "Easy",
    dots: 1,
    note: "A finish floor in an existing room rarely needs a permit.",
    basis: "plans.flooring permits: Usually none.",
  },
  drywall: {
    level: "Easy",
    dots: 1,
    note: "Hanging board in an existing room often does not need a permit.",
    basis: "plans.drywall permits: Depends on the work behind it.",
  },
  gutters: {
    level: "Easy",
    dots: 1,
    note: "Replacing gutters is rarely a building-permit job. Two people and solid ladders.",
    basis: "extra-plans.gutters permit and timeline detail.",
  },
  vanity: {
    level: "Easy",
    dots: 1,
    note: "Replacing a vanity in the same spot is often allowed without a permit.",
    basis: "extra-plans.vanity Plumbing permit note.",
  },
  closet: {
    level: "Easy",
    dots: 1,
    note: "A closet system does not need a permit.",
    basis: "extra-plans.closet permit note.",
  },
  backsplash: {
    level: "Easy",
    dots: 1,
    note: "Add a day if the wall needs repair before the tile.",
    basis: "extra-plans.backsplash timeline detail.",
  },
  windows: {
    level: "Moderate",
    dots: 2,
    note: "A like-for-like swap is sometimes exempt. Ask if the size changes, especially for bedroom egress.",
    basis: "extra-plans.windows permit note.",
  },
  decking: {
    level: "Moderate",
    dots: 2,
    note: "A helper matters once the boards are long.",
    basis: "extra-plans.decking timeline detail.",
  },
  fence: {
    level: "Moderate",
    dots: 2,
    note: "Posts, rails, and concrete. A gate is extra. Height rules are local.",
    basis: "Fence plan steps plus the fence guide’s city-height warning. No new statistic.",
  },
  shed: {
    level: "Moderate",
    dots: 2,
    note: "Two people can stand the walls.",
    basis: "extra-plans.shed timeline detail, used as written.",
  },
  patio: {
    level: "Moderate",
    dots: 2,
    note: "Pavers on a gravel base. A permit, where one is required, is local.",
    basis: "Patio project lede and the concrete-patio guide’s permit range, not a new figure.",
  },
  concrete: {
    level: "Moderate",
    dots: 2,
    note: "Form, pour, and finish a pad. The truck does not include the labor.",
    basis: "Concrete plan: the list is material, and flatwork labor stays separate.",
  },
  driveway: {
    level: "Moderate",
    dots: 2,
    note: "A driveway is more base and more hauling than a patio.",
    basis: "Driveway project copy. No new production rate.",
  },
  counters: {
    level: "Moderate",
    dots: 2,
    note: "The slab is templated after the bases are in. The shop does the cutouts.",
    basis: "plans.kitchen watchout on stone seams, applied to the counter project.",
  },
  cabinets: {
    level: "Moderate",
    dots: 2,
    note: "Doors and boxes are a measured run. Moving a sink is a different job.",
    basis: "Cabinet guide: refacing does not move a sink.",
  },
  laundry: {
    level: "Moderate",
    dots: 2,
    note: "Hookups that stay put are simpler than moving the drain.",
    basis: "Same distinction the bathroom plan draws for a toilet that stays in place.",
  },
  office: {
    level: "Moderate",
    dots: 2,
    note: "A finish room: flooring, paint, and storage. New walls are a different project.",
    basis: "Office project is a finish scope, not an addition.",
  },
  kitchen: {
    level: "Hard",
    dots: 3,
    note: "Cabinets and stone set the schedule. Moving walls or circuits is a permit question.",
    basis: "plans.kitchen steps and permit notes.",
  },
  bathroom: {
    level: "Hard",
    dots: 3,
    note: "Opening the wet wall is a different job from swapping a toilet in place.",
    basis: "plans.bathroom permit note.",
  },
  deck: {
    level: "Hard",
    dots: 3,
    note: "Most cities permit a new deck. This list is not the drawing.",
    basis: "plans.deck permit note.",
  },
  roofing: {
    level: "Hard",
    dots: 3,
    note: "A tear-off is often permitted, and the work is on a roof.",
    basis: "plans.roofing permit note and the harness in the tool list.",
  },
  basement: {
    level: "Hard",
    dots: 3,
    note: "Finished basements are commonly permitted: egress, alarms, and ceiling height.",
    basis: "plans.basement permit note.",
  },
  siding: {
    level: "Hard",
    dots: 3,
    note: "Re-siding is often a permit, because it is the weather barrier.",
    basis: "extra-plans.siding permit note.",
  },
  retaining: {
    level: "Hard",
    dots: 3,
    note: "Walls over about 4 ft often need an engineer and a permit.",
    basis: "extra-projects.retaining dimensionHint.",
  },
  addition: {
    level: "Hard",
    dots: 3,
    note: "A new room is a structure. Expect a permit before a materials list is enough.",
    basis: "Addition is a new room, and the kitchen plan already treats moving walls as a permit.",
  },
}
