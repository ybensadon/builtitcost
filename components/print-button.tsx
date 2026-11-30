"use client"

export function PrintButton({ label = "Print / Save PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      className="no-print inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 text-base font-medium"
      onClick={() => window.print()}
    >
      {label}
    </button>
  )
}
