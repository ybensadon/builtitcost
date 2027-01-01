/**
 * The one fixed bottom summary bar for small screens (CLEANUP item 15). Used by the /list materials bar and the
 * job estimators. Pages that render it pass leaveBarRoom to SiteFooter so the footer credit can scroll above it.
 * Never render two on one page.
 */
export function MobileSummaryBar({
  label,
  value,
  href,
  action,
  testId,
}: {
  label: string
  value: string
  href: string
  action: string
  testId?: string
}) {
  return (
    <div
      role="region"
      aria-label={label}
      data-testid={testId}
      className="mobile-summary-bar fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 bg-night px-5 max-[359px]:gap-2 max-[359px]:px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-white shadow-[0_-6px_20px_rgba(0,0,0,.18)] lg:hidden"
    >
      <div className="min-w-0">
        <div className="text-[11px] tracking-wider text-white/60 uppercase">{label}</div>
        <div className="mono font-display text-[22px] leading-none font-extrabold whitespace-nowrap max-[361px]:text-[16px] sm:text-[26px]">{value}</div>
      </div>
      <a href={href} className="inline-flex min-h-[50px] shrink-0 items-center rounded-xl bg-tape px-5 py-3 text-[17px] font-semibold text-ink max-[361px]:px-3">{action}</a>
    </div>
  )
}
