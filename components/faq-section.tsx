import Link from "next/link"
import { faqPageJsonLd } from "@/lib/faq-json"
import type { FaqItem } from "@/lib/types"

const PATH = /(\/(?:methodology|guides\/how-to-read-a-quote|quote-checker)(?:\?[^\s]+)?)/g

function linkify(text: string) {
  const parts = text.split(PATH)
  return parts.map((part, index) =>
    part.startsWith("/") ? (
      <Link key={index} href={part} className="underline underline-offset-4 hover:underline">
        {part}
      </Link>
    ) : (
      <span key={index}>{part}</span>
    ),
  )
}

export function FaqSection({
  title,
  intro,
  items,
  id,
}: {
  title: string
  intro?: string
  items: FaqItem[]
  id?: string
}) {
  return (
    <section id={id} className="min-w-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd(items)) }} />
      <h2 className="text-3xl">{title}</h2>
      {intro ? <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{intro}</p> : null}
      <div className="mt-4 grid max-w-3xl gap-5">
        {items.map((item) => (
          <article key={item.question} className="rounded-2xl border border-border bg-card px-4 py-3">
            <h3 className="text-xl">{item.question}</h3>
            <p className="mt-1 text-base leading-7">{linkify(item.answer)}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
