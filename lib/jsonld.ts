import { sourceById } from "@/data/resources/sources"
import type { GuideDef } from "@/data/resources/types"
import { toIsoDate } from "@/lib/dates"
import { isoDate, pageCreatedIso } from "@/lib/page-dates"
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

/**
 * Dataset node for the stats report guide only. It describes the tables the page shows, so it stays
 * in step with the visible content. No distribution or license is claimed: the ranges belong to the
 * publishers named in each row.
 */
export function reportDatasetNode(guide: GuideDef) {
  const modified = toIsoDate(guide.updated)
  return {
    "@type": "Dataset" as const,
    name: "Home project cost ranges compiled from public sources, 2027 planning edition",
    description:
      "Installed cost ranges for common home projects, Cost vs. Value average job cost and resale value, regional averages, and BLS trade wages, each with the source and date it was published.",
    url: `${siteUrl()}/guides/${guide.slug}`,
    datePublished: pageCreatedIso(`/guides/${guide.slug}`),
    dateModified: modified,
    temporalCoverage: `2023-09/${modified.slice(0, 7)}`,
    spatialCoverage: { "@type": "Country" as const, name: "United States" },
    creator: { "@type": "Organization" as const, name: SITE_NAME, url: siteUrl() },
    isAccessibleForFree: true,
    isBasedOn: guide.sources.map((id) => sourceById(id).url),
    variableMeasured: [
      "Installed cost per square foot",
      "Installed project total",
      "Average job cost",
      "Resale value",
      "Cost recouped (percent)",
      "Hourly wage (10th percentile, median, 90th percentile)",
    ],
  }
}

/** A free, browser-based calculator. The site has no accounts or paid tiers, so the offer price is 0. */
export function webApplicationLd(tool: { name: string; description: string; href: string; updated: string }): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: `${siteUrl()}${tool.href}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: "en-US",
    isAccessibleForFree: true,
    datePublished: pageCreatedIso(tool.href),
    dateModified: toIsoDate(tool.updated),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: organizationNode(),
  }
}

/** WebPage dates for indexable pages that are not Articles or WebApplications. dateModified stays the existing updated source. */
export function webPageLd(page: { name: string; path: string; modified: string; published?: string }): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.name,
    url: `${siteUrl()}${page.path === "/" ? "/" : page.path}`,
    datePublished: page.published ? isoDate(page.published) : pageCreatedIso(page.path),
    dateModified: isoDate(page.modified),
    publisher: organizationNode(),
  }
}

/** The tools listed on /tools, in the order shown. */
export function toolsItemListLd(tools: { name: string; href: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BuildItCost calculators and tools",
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: tool.name,
      url: `${siteUrl()}${tool.href}`,
    })),
  }
}
