import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ResultView } from "@/components/result-view"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { inputFromSearchParams } from "@/lib/planning"

export const metadata: Metadata = {
  title: "Your shopping list",
  robots: { index: false, follow: false },
}

export default function ListPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-5 pt-6 pb-28 lg:px-10">
        <Suspense fallback={<p>Building the list…</p>}>
          <ListBody searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter leaveBarRoom />
    </>
  )
}

async function ListBody({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const input = inputFromSearchParams(params)
  if (!input) {
    return (
      <p className="py-10">
        This link does not include a project size. <Link href="/start" className="font-semibold text-brick">Start a project</Link>.
      </p>
    )
  }
  return <ResultView initialInput={input} />
}
