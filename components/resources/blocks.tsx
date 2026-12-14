import Link from "next/link"
import { glossary } from "@/data/resources"
import type { Block } from "@/data/resources/types"
import { parseRichText, type RichPart } from "@/components/resources/rich-text"

const TERMS = [...glossary].sort((a, b) => b.term.length - a.term.length)

export function glossaryAnchor(term: string): string {
  return term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

function RichParts({ parts }: { parts: RichPart[] }) {
  return (
    <>
      {parts.map((part, index) => {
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

/** First whole-word use of each glossary term in a guide, linking the glossary anchor. */
function withGlossary(parts: RichPart[], used: Set<string>): RichPart[] {
  const out: RichPart[] = []
  for (const part of parts) {
    if (part.kind !== "text" || used.size === TERMS.length) {
      out.push(part)
      continue
    }
    let rest = part.text
    while (rest.length > 0) {
      let hit: { index: number; length: number; term: string } | null = null
      for (const entry of TERMS) {
        if (used.has(entry.term)) continue
        const pattern = new RegExp(`(^|[^A-Za-z0-9])(${entry.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?)(?![A-Za-z0-9])`, "i")
        const match = pattern.exec(rest)
        if (!match) continue
        const index = match.index + match[1].length
        if (!hit || index < hit.index) hit = { index, length: match[2].length, term: entry.term }
      }
      if (!hit) {
        out.push({ kind: "text", text: rest })
        break
      }
      if (hit.index > 0) out.push({ kind: "text", text: rest.slice(0, hit.index) })
      const label = rest.slice(hit.index, hit.index + hit.length)
      out.push({ kind: "link", href: `/guides/glossary#${glossaryAnchor(hit.term)}`, label })
      used.add(hit.term)
      rest = rest.slice(hit.index + hit.length)
    }
  }
  return out
}

export function ContentBlocks({ blocks, linkGlossary = false }: { blocks: Block[]; linkGlossary?: boolean }) {
  const used = new Set<string>()
  const text = (value: string) => {
    const parts = parseRichText(value)
    return <RichParts parts={linkGlossary ? withGlossary(parts, used) : parts} />
  }
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return <h2 key={index} className="text-2xl" id={block.id}>{block.text}</h2>
          case "h3":
            return <h3 key={index} className="text-xl">{block.text}</h3>
          case "p":
            return <p key={index} className="text-base leading-7">{text(block.text)}</p>
          case "note":
            return <p key={index} className="rounded-xl border border-border bg-card px-4 py-3 text-base leading-7">{text(block.text)}</p>
          case "ul":
            return (
              <ul key={index} className="grid list-disc gap-2 pl-5 text-base leading-7">
                {block.items.map((item) => (
                  <li key={item}>{text(item)}</li>
                ))}
              </ul>
            )
          case "table":
            return (
              <div key={index} className="max-w-full min-w-0 overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-base">
                  <caption className="px-3 py-2 text-left text-base text-muted-foreground">{block.caption}</caption>
                  <thead className="bg-muted/70">
                    <tr>
                      {block.headers.map((header) => (
                        <th key={header} className="px-3 py-2 font-medium">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join("|")} className="border-t border-border">
                        {row.map((cell, cellIndex) => (
                          <td key={`${cell}-${cellIndex}`} className="px-3 py-3 align-top">{text(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          default:
            return null
        }
      })}
    </>
  )
}
