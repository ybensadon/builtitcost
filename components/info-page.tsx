import type { ReactNode } from "react"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { SITE_PAGES_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"

/** Shell for About, Contact, Privacy, and Terms. */
export function InfoPage({
  title,
  lede,
  crumb,
  path,
  updated = SITE_PAGES_UPDATED,
  showDisclaimer = true,
  children,
}: {
  title: string
  lede?: string
  crumb: string
  path: string
  updated?: string
  showDisclaimer?: boolean
  children: ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: title, path, modified: updated })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: crumb }]} />
        <header>
          <h1 className="text-4xl">{title}</h1>
          {lede ? <p className="mt-3 text-lg leading-8 text-muted-foreground">{lede}</p> : null}
        </header>
        <section className="grid gap-4 text-base leading-7 [&_h2]:mt-4 [&_h2]:text-2xl [&_ul]:grid [&_ul]:gap-2 [&_ul]:pl-5 [&_ul]:list-disc">
          {children}
        </section>
        {showDisclaimer ? <Disclaimer /> : null}
      </main>
      <SiteFooter />
    </>
  )
}

export function MailLink({ email }: { email: string }) {
  return (
    <a href={`mailto:${email}`} className="font-medium text-primary underline-offset-4 hover:underline">
      {email}
    </a>
  )
}
