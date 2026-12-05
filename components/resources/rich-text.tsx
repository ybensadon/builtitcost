import { projectByGuideSlug } from "@/data/projects"
import { getGuide } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"

export type RichPart =
  | { kind: "text"; text: string }
  | { kind: "link"; href: string; label: string; external?: boolean }

export function parseRichText(text: string): RichPart[] {
  return text.split(/(\[\[[^\]]+\]\])/g).map((part) => {
    const token = /^\[\[([^\]]+)\]\]$/.exec(part)
    if (!token) return { kind: "text" as const, text: part }

    const guideMatch = /^guide:([a-z0-9-]+)$/.exec(token[1])
    if (guideMatch) {
      const guide = getGuide(guideMatch[1])
      if (!guide) throw new Error(`Unknown guide ${guideMatch[1]}`)
      return { kind: "link" as const, href: `/guides/${guide.slug}`, label: guide.title }
    }

    const hubMatch = /^hub:([a-z0-9-]+)$/.exec(token[1])
    if (hubMatch) {
      const project = projectByGuideSlug(hubMatch[1])
      if (!project) throw new Error(`Unknown hub ${hubMatch[1]}`)
      return { kind: "link" as const, href: `/${project.guideSlug}`, label: project.guideTitle }
    }

    const source = sourceById(token[1])
    return { kind: "link" as const, href: source.url, label: source.name, external: true }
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
          <a key={index} href={part.href} className="font-medium text-primary underline-offset-4 hover:underline">
            {part.label}
          </a>
        )
      })}
    </>
  )
}
