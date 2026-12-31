import { createdLabel, isoDate } from "@/lib/page-dates"

/** Visible first-publish line. The modified date stays in JSON-LD only. */
export function CreatedDate({ iso, className }: { iso: string; className?: string }) {
  const date = isoDate(iso)
  return (
    <p className={className}>
      <time dateTime={date}>{createdLabel(date)}</time>
    </p>
  )
}
