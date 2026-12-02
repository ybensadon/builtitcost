import { SITE_NAME, siteUrl } from "@/lib/site"

export interface FaqEntry {
  question: string
  answer: string
}

export function faqPageLd(faq: FaqEntry[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }
}

/** Organization node for Article publisher/author graphs. */
export function organizationNode() {
  return {
    "@type": "Organization" as const,
    name: SITE_NAME,
    url: siteUrl(),
    logo: `${siteUrl()}/logo-512.png`,
  }
}

/** Site-wide Organization graph. Logo is the square mark, not the 1200×630 share card. */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    ...organizationNode(),
  }
}
