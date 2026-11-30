import { Breadcrumbs } from "@/components/breadcrumbs"
import { siteUrl } from "@/lib/site"

export function ResourceCrumbs({ items }: { items: { href?: string; label: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href ? `${siteUrl()}${item.href}` : undefined,
    })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={items} />
    </>
  )
}
