import Link from "next/link"
import { projectByGuideSlug, projectLinkLabel } from "@/data/projects"
import { getGuide } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { navToolBySlug } from "@/data/resources/tool-nav"
import { getTool } from "@/data/resources/tools"

/**
 * Inline tokens inside guide text, table cells, hub copy, and FAQ answers:
 *   [[source-id]]            link to a source, labeled with the source name
 *   [[source-id|label]]      link to a source with your own label
 *   [[guide:slug]]           link to a guide on this site, labeled with the guide title
 *   [[guide:slug|label]]     link to a guide with your own label
 *   [[hub:slug]]             link to a cost hub, labeled with the hub title
 *   [[hub:slug|label]]       link to a cost hub with your own label
 *   [[tool:slug|label]]      link to a calculator; the label should be its search phrase
 * An unknown source id, guide slug, or hub slug throws, so a typo fails the build instead of shipping a dead link.
 */
export const RICH_TOKEN = /(\[\[(?:(?:guide|hub|tool):)?[a-z0-9-]+(?:\|[^\]]+)?\]\])/g
const TOKEN_PARTS = /^\[\[(?:(guide|hub|tool):)?([a-z0-9-]+)(?:\|([^\]]+))?\]\]$/

export type RichPart =
  | { kind: "text"; text: string }
  | { kind: "link"; href: string; label: string; external?: boolean }

export function parseRichText(text: string): RichPart[] {
  const splitter = new RegExp(RICH_TOKEN.source, RICH_TOKEN.flags)
  return text.split(splitter).map((part) => {
    const match = TOKEN_PARTS.exec(part)
    if (!match) return { kind: "text" as const, text: part }
    const [, kind, id, label] = match
    if (kind === "guide") {
      const guide = getGuide(id)
      if (guide) return { kind: "link" as const, href: `/guides/${guide.slug}`, label: label ?? guide.title }
      const extra: Record<string, { href: string; title: string }> = {
        glossary: { href: "/guides/glossary", title: "Glossary" },
        checklists: { href: "/guides/checklists", title: "Planning checklists" },
      }
      const page = extra[id]
      if (!page) throw new Error(`Unknown guide ${id}`)
      return { kind: "link" as const, href: page.href, label: label ?? page.title }
    }
    if (kind === "hub") {
      const project = projectByGuideSlug(id)
      if (!project) throw new Error(`Unknown hub ${id}`)
      return { kind: "link" as const, href: `/${project.guideSlug}`, label: label ?? projectLinkLabel(project) }
    }
    if (kind === "tool") {
      const tool = getTool(id)
      if (tool) return { kind: "link" as const, href: `/tools/${tool.slug}`, label: label ?? tool.name }
      const nav = navToolBySlug(id)
      if (!nav) throw new Error(`Unknown tool ${id}`)
      return { kind: "link" as const, href: nav.href, label: label ?? nav.name }
    }
    const source = sourceById(id)
    return { kind: "link" as const, href: source.url, label: label ?? source.name, external: true }
  })
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRichText(text).map((part, index) => {
        if (part.kind === "text") return <span key={index}>{part.text}</span>
        if (part.external) {
          return (
            <a key={index} href={part.href} rel="noopener noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">
              {part.label}
            </a>
          )
        }
        return (
          <Link key={index} href={part.href} className="font-medium text-primary underline-offset-4 hover:underline">
            {part.label}
          </Link>
        )
      })}
    </>
  )
}
