import Link from "next/link"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-4xl">That page is not in the notebook.</h1>
        <p className="mt-3 text-muted-foreground">The estimate may have been removed, or the address is off by a character.</p>
        <div className="mt-6 flex gap-4 text-sm">
          <Link className="font-medium text-primary underline" href="/estimates">Browse estimates</Link>
          <Link className="underline" href="/workspace">Start a project</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
