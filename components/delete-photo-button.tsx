"use client"

import { useState } from "react"

export function DeletePhotoButton({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function remove() {
    setBusy(true)
    setError("")
    const response = await fetch(`/api/photos/${id}`, { method: "DELETE" })
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    setBusy(false)
    if (response.status === 404 || response.ok) {
      onDeleted()
      return
    }
    setError(body.error || "The photo could not be deleted.")
  }

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="inline-flex min-h-11 items-center text-[16px] font-semibold text-brick">
        Delete photo
      </button>
    )
  }

  return (
    <div className="grid gap-2">
      <p className="text-[14px] text-ink-soft">Delete this photo? It is removed from storage and cannot be restored.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void remove()} className="inline-flex min-h-12 items-center rounded-full bg-ink px-4 py-2 text-[18px] font-semibold text-white disabled:opacity-50">
          {busy ? "Deleting…" : "Delete photo"}
        </button>
        <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 text-[18px] font-semibold">
          Keep it
        </button>
      </div>
      {error ? <p className="text-[14px] text-ink-soft">{error}</p> : null}
    </div>
  )
}
