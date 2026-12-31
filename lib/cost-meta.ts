import type { ProjectMeta } from "@/data/projects"

const DECK_META =
  "Plan a deck: compare a new build with replacing only the boards, and see materials and labor costs for your project."

/** Cost-page meta descriptions from the Phase 1 messaging table. Title tags and H1s stay as they are. */
export function costPageDescription(project: ProjectMeta): string {
  if (project.type === "deck") return DECK_META
  return `Plan your ${project.noun}: compare your options and see materials and labor costs before you spend.`
}
