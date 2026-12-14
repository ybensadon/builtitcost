import { guidePath, projectLinkLabel, projectMeta } from "@/data/projects"
import { toolList } from "@/data/resources/tools"
import type { ToolDef, ToolGroup } from "@/data/resources/types"
import { CALCULATOR_LINKS_UPDATED, TOOLS_UPDATED } from "@/lib/dates"

/**
 * One registry of every tool page, built from toolList plus the three money tools. The homepage Calculators
 * section, the footer list, the Related calculators block, the /tools ItemList, and the tests all read it, so a
 * tool added to toolList shows up everywhere and cannot be left out of the homepage.
 */
export type NavGroup = ToolGroup | "money"

export interface NavTool {
  slug: string
  href: string
  /** The search phrase used as anchor text everywhere: "Concrete slab calculator", "Gravel calculator". */
  name: string
  /** Page title (H1) when it differs from the anchor name. */
  title: string
  summary: string
  group: NavGroup
  related: string[]
  /** Display date the page last changed. */
  updated: string
}

export const TOOL_GROUPS: { id: NavGroup; label: string }[] = [
  { id: "concrete", label: "Concrete & masonry" },
  { id: "landscaping", label: "Landscaping" },
  { id: "framing", label: "Framing & exterior" },
  { id: "interior", label: "Interior" },
  { id: "money", label: "Money tools" },
]

/** Not in toolList: each has its own page component. */
export const MONEY_TOOLS: NavTool[] = [
  {
    slug: "quote-checker",
    href: "/quote-checker",
    name: "Quote checker",
    title: "Quote checker",
    summary: "Compare a contractor's total with a materials subtotal and a separate labor range. Nothing you type is stored.",
    group: "money",
    related: ["financing-calculator", "remodel-roi", "concrete-slab"],
    updated: TOOLS_UPDATED,
  },
  {
    slug: "financing-calculator",
    href: "/tools/financing-calculator",
    name: "Financing calculator",
    title: "Financing calculator",
    summary: "Monthly payment, interest, and total paid from a rate you type. No default rate and no lender form.",
    group: "money",
    related: ["remodel-roi", "quote-checker", "kitchen-remodel-cost-calculator", "roofing-calculator", "deck-board-calculator"],
    updated: CALCULATOR_LINKS_UPDATED,
  },
  {
    slug: "remodel-roi",
    href: "/tools/remodel-roi",
    name: "Remodel resale value",
    title: "Remodel resale value",
    summary: "2025 Cost vs. Value job cost, resale value, and cost recouped, nationally and by region.",
    group: "money",
    related: ["financing-calculator", "quote-checker", "roofing-calculator", "siding-calculator"],
    updated: CALCULATOR_LINKS_UPDATED,
  }
]

function fromToolDef(tool: ToolDef): NavTool {
  return {
    slug: tool.slug,
    href: `/tools/${tool.slug}`,
    name: tool.name,
    title: tool.title,
    summary: tool.summary,
    group: tool.group,
    related: tool.related,
    updated: tool.updated ?? TOOLS_UPDATED,
  }
}

export const navTools: NavTool[] = [...toolList.map(fromToolDef), ...MONEY_TOOLS]

export function navToolBySlug(slug: string): NavTool | undefined {
  return navTools.find((tool) => tool.slug === slug)
}

/** Homepage groups, in display order. Each group lists its tools in toolList order, money tools last. */
export function navGroups(): { id: NavGroup; label: string; tools: NavTool[] }[] {
  return TOOL_GROUPS.map((group) => ({ ...group, tools: navTools.filter((tool) => tool.group === group.id) }))
}

/** The footer list: the calculators people search for most. */
export const FOOTER_TOOL_SLUGS = [
  "concrete-slab",
  "gravel-calculator",
  "mulch-calculator",
  "soil-calculator",
  "lumber-calculator",
  "roofing-calculator",
  "stair-calculator",
  "paint-calculator",
  "asphalt-calculator",
  "siding-calculator",
  "kitchen-remodel-cost-calculator",
]

export function footerTools(): NavTool[] {
  return FOOTER_TOOL_SLUGS.map((slug) => navToolBySlug(slug)).filter((tool) => tool != null)
}

export function relatedNavTools(slug: string): NavTool[] {
  const tool = navToolBySlug(slug)
  if (!tool) return []
  return tool.related.map((item) => navToolBySlug(item)).filter((item) => item != null)
}

/** The page's own links, then one cost page per project type in costPages, without repeating an address. */
export function toolPageLinks(tool: ToolDef): { href: string; label: string }[] {
  const links = [...(tool.links ?? [])]
  for (const type of tool.costPages) {
    const href = guidePath(type)
    if (!links.some((link) => link.href === href)) links.push({ href, label: projectLinkLabel(projectMeta(type)) })
  }
  return links
}

/** Home > Calculators > this tool. */
export function toolCrumbs(label: string): { href?: string; label: string }[] {
  return [{ href: "/", label: "Home" }, { href: "/tools", label: "Calculators" }, { label }]
}
