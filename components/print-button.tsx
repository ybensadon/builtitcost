"use client"

export function PrintButton({ label = "Print page" }: { label?: string }) {
  return (
    <button
      type="button"
      className="no-print inline-flex min-h-12 items-center rounded-lg border border-border bg-card px-4 py-2 text-[18px] font-medium"
      onClick={() => window.print()}
    >
      {label}
    </button>
  )
}
