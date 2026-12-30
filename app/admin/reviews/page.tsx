import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { adminEnabled, isAdmin } from "@/lib/admin-auth"
import { listLibraryFlags, listReviewQueue, type ReviewRow } from "@/lib/admin-store"
import { reasonLabel } from "@/lib/quality"
import { formatMoney } from "@/lib/format"
import { adminLogin, adminLogout, photoReviewAction, reviewAction } from "./actions"

export const metadata: Metadata = {
  title: "Review queue",
  robots: { index: false, follow: false, nocache: true },
}

type Params = Promise<{ scope?: string; reason?: string; done?: string; error?: string }>

export default function ReviewsPage({ searchParams }: { searchParams: Params }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8">
      <h1 className="text-3xl">Review queue</h1>
      <Suspense fallback={<p className="mt-4 text-sm">Loading…</p>}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function Queue({ searchParams }: { searchParams: Params }) {
  await connection()
  const params = await searchParams
  if (!adminEnabled()) {
    return <p className="mt-4 text-sm text-muted-foreground">The review queue is off. Set ADMIN_SECRET to turn it on.</p>
  }
  if (!(await isAdmin())) {
    return (
      <form action={adminLogin} className="mt-6 flex max-w-sm flex-col gap-3">
        <label className="text-sm font-medium" htmlFor="secret">Admin secret</label>
        <input id="secret" name="secret" type="password" autoComplete="off" required className="h-11 rounded-lg border border-border px-3" />
        <button type="submit" className="min-h-12 rounded-lg bg-primary px-4 py-2 text-base font-medium text-primary-foreground">Sign in</button>
        {params.error ? <p className="text-sm text-destructive">{params.error}</p> : null}
      </form>
    )
  }

  const scope = (["attention", "private", "recent", "all"] as const).find((value) => value === params.scope) ?? "attention"
  const [rows, flags] = await Promise.all([listReviewQueue({ scope, reason: params.reason }), listLibraryFlags()])
  const back = `/admin/reviews?scope=${scope}${params.reason ? `&reason=${encodeURIComponent(params.reason)}` : ""}`

  return (
    <div className="mt-4 space-y-6">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {(["attention", "private", "recent", "all"] as const).map((value) => (
          <Link key={value} href={`/admin/reviews?scope=${value}`} className={value === scope ? "font-semibold underline" : "underline-offset-4 hover:underline"}>
            {value === "attention" ? "Private + last 14 days + unapproved photos" : value === "private" ? "Private" : value === "recent" ? "Last 14 days" : "All visitor projects"}
          </Link>
        ))}
        <form action={adminLogout} className="ml-auto">
          <button type="submit" className="underline-offset-4 hover:underline">Sign out</button>
        </form>
      </div>
      {params.done ? <p role="status" className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm">{params.done}</p> : null}
      {params.error ? <p role="alert" className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">{params.error}</p> : null}

      {flags.length > 0 ? (
        <section>
          <h2 className="text-xl">Library pages that fail today&apos;s checks</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {flags.map((flag) => (
              <li key={flag.slug}>
                <Link href={`/estimates/${flag.slug}`} className="underline">{flag.title}</Link> — {flag.reasons.map(reasonLabel).join(", ")}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">All library pages pass today&apos;s checks.</p>
      )}

      <section>
        <h2 className="text-xl">Visitor projects ({rows.length})</h2>
        {rows.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Nothing here.</p> : null}
        <ul className="mt-3 divide-y divide-border">
          {rows.map((row) => (
            <ReviewItem key={row.slug} row={row} back={back} />
          ))}
        </ul>
      </section>
    </div>
  )
}

function statusOf(row: ReviewRow): string {
  if (row.unpublishedAt) return "Unpublished (410)"
  return row.visibility === "public" ? "Public" : "Private"
}

function ReviewItem({ row, back }: { row: ReviewRow; back: string }) {
  const buttons: [string, string][] = [
    ["keep-private", row.unpublishedAt ? "Restore private" : "Keep private"],
    ["make-public", "Make public"],
    ["unpublish", "Unpublish (410)"],
    ["delete", "Delete (410)"],
  ]
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Link href={`/estimates/${row.slug}`} className="font-medium underline-offset-4 hover:underline" target="_blank">{row.title}</Link>
        <span className="text-sm text-muted-foreground">{statusOf(row)}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {row.city || "No city"}, {row.state || "no state"} · {row.projectType} · {row.tier} · {formatMoney(row.materialTotal)} ·{" "}
        {row.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · ip {row.ipHash?.slice(0, 8) ?? "n/a"} ·{" "}
        {row.formEngagedMs == null ? "no timing" : `${Math.round(row.formEngagedMs / 1000)}s on form`}
        {row.reviewedAt ? ` · reviewed ${row.reviewedAt.toISOString().slice(0, 10)}` : ""}
      </p>
      <p className="mt-1 text-sm">
        {row.reasons.length === 0 ? "No flags." : row.reasons.map((reason) => (
          <Link key={reason} href={`/admin/reviews?reason=${reason}`} className="mr-2 inline-flex min-h-8 items-center rounded-full border border-border px-2 py-1 text-sm">{reasonLabel(reason)}</Link>
        ))}
      </p>
      {row.photos.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-4">
          {row.photos.map((photo) => (
            <li key={photo.id} className="w-44 text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-only preview served by /admin/photos */}
              <img src={`/admin/photos/${photo.id}`} alt="Visitor upload awaiting review" width={176} height={128} className="h-32 w-44 rounded-md border border-border object-cover" />
              <p className="mt-1 text-muted-foreground">
                {photo.status}
                {photo.shareRequested ? " · visitor chose to share" : " · not shared"}
              </p>
              <div className="mt-1 flex gap-2">
                {photo.status !== "approved" && photo.status !== "flagged" ? (
                  <form action={photoReviewAction}>
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="action" value="approve" />
                    <input type="hidden" name="back" value={back} />
                    <button type="submit" className="min-h-11 rounded-lg border border-border px-2 py-1.5 text-[18px] hover:border-primary/50">Approve photo</button>
                  </form>
                ) : null}
                <form action={photoReviewAction}>
                  <input type="hidden" name="id" value={photo.id} />
                  <input type="hidden" name="action" value="delete" />
                  <input type="hidden" name="back" value={back} />
                  <button type="submit" className="min-h-11 rounded-lg border border-border px-2 py-1.5 text-[18px] hover:border-primary/50">Delete photo</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {buttons.map(([action, label]) => (
          <form key={action} action={reviewAction}>
            <input type="hidden" name="slug" value={row.slug} />
            <input type="hidden" name="action" value={action} />
            <input type="hidden" name="back" value={back} />
            <button type="submit" className="min-h-11 rounded-lg border border-border px-3 py-1.5 text-base hover:border-primary/50">{label}</button>
          </form>
        ))}
      </div>
    </li>
  )
}
