import Link from "next/link"
import { relatedNavTools } from "@/data/resources/tool-nav"

/** 3 to 5 sibling calculators as plain server-rendered links. */
export function RelatedTools({ slug }: { slug: string }) {
  const tools = relatedNavTools(slug)
  if (tools.length === 0) return null
  return (
    <section aria-labelledby="related-calculators">
      <h2 id="related-calculators" className="text-2xl">Related calculators</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <li key={tool.slug} className="rounded-2xl border border-border bg-card p-4">
            <Link href={tool.href} className="inline-flex min-h-11 items-center text-lg font-medium text-primary underline-offset-4 hover:underline">{tool.name}</Link>
            <p className="text-base leading-7 text-muted-foreground">{tool.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
