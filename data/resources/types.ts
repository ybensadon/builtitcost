import type { ProjectType } from "@/lib/types"
import type { ToolInputs } from "@/lib/calculators"

export interface Field {
  id: string
  label: string
  /** "text" keeps the value as typed (a ZIP with a leading zero). */
  type: "number" | "select" | "text"
  unit?: string
  min?: number
  max?: number
  step?: number
  options?: { value: string; label: string }[]
  /** Placeholder and length limit for a text field. */
  placeholder?: string
  maxLength?: number
  showWhen?: { id: string; value: string }
}

export interface Faq {
  question: string
  answer: string
}

/** Where a calculator sits on the homepage, the footer, and the /tools index. Money tools are listed in tool-nav.ts. */
export type ToolGroup = "concrete" | "landscaping" | "framing" | "interior"

export interface ToolDef {
  slug: string
  kind: string
  name: string
  title: string
  description: string
  summary: string
  fields: Field[]
  defaults: ToolInputs
  tips: string[]
  faq: Faq[]
  projectTypes: ProjectType[]
  guideSlugs: string[]
  workspaceType: ProjectType
  sources: string[]
  diagram: "slab" | "footing" | "column" | "post" | "gravel" | "bed" | "volume" | "paver" | "fence" | "deck" | "tile" | "wall" | "paint" | "counter" | "board" | "roof" | "stair" | "asphalt" | "none"
  /** Homepage group for this calculator. */
  group: ToolGroup
  /**
   * Cost pages (by project type) and their published estimates that link this calculator with its search
   * phrase. projectResources and the "Cost pages" list on the tool page both read this, so they cannot drift.
   */
  costPages: ProjectType[]
  /** 3 to 5 slugs of sibling tools (calculators, financing, resale, quote checker) for the Related calculators block. */
  related: string[]
  /** Extra headed sections shown after the tips (each heading renders as an H2). */
  sections?: { heading: string; paragraphs: string[] }[]
  /** Cost pages, estimates, and sibling tools to link from the tool page. */
  links?: { href: string; label: string }[]
  /** Display date when this tool's own content last changed. Defaults to TOOLS_UPDATED. */
  updated?: string
}

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id?: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; caption: string; headers: string[]; rows: string[][] }
  | { type: "note"; text: string }

export interface GuideDef {
  slug: string
  title: string
  /** Visible H1 when it should differ from the title tag. */
  h1?: string
  description: string
  dek: string
  updated: string
  projectTypes: ProjectType[]
  toolSlugs: string[]
  related: string[]
  blocks: Block[]
  faq: Faq[]
  sources: string[]
}

export interface GlossaryEntry {
  term: string
  definition: string
}

export interface Checklist {
  slug: string
  title: string
  intro: string
  items: { title: string; detail: string }[]
}
