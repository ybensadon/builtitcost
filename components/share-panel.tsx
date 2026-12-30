"use client"

import { useEffect, useState } from "react"
import QRCode from "qrcode"
import { listHref, saveProject } from "@/lib/saved-projects"
import type { EstimateInput } from "@/lib/types"

export function SharePanel({
  input,
  name,
  materialTotal,
  open,
  onClose,
}: {
  input: EstimateInput
  name: string
  materialTotal: number
  open: boolean
  onClose: () => void
}) {
  const [qr, setQr] = useState("")
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const path = listHref(input)
  const url = typeof window === "undefined" ? path : `${window.location.origin}${path}`

  useEffect(() => {
    if (!open) return
    let cancel = false
    QRCode.toDataURL(url, { margin: 1, width: 240 }).then((data) => {
      if (!cancel) setQr(data)
    }).catch(() => {
      if (!cancel) setQr("")
    })
    return () => {
      cancel = true
    }
  }, [open, url])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-modal="true" aria-label="Share this list">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Share this list</h2>
          <button type="button" className="inline-grid size-11 place-items-center rounded-full border border-line" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="mt-2 text-sm leading-6 text-ink-soft">The link only carries the measurements. It does not ask for a name or an email, and it does not save anything on our server.</p>
        <p className="mt-3 break-all rounded-xl bg-sand px-3 py-2 text-xs">{url}</p>
        {qr ? (
          // The QR is a data URL generated in the browser.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt="QR code for this shopping list" className="mx-auto mt-4 size-48" />
        ) : null}
        <div className="mt-4 grid gap-2">
          <button
            type="button"
            className="min-h-12 rounded-full bg-brick px-4 py-2 text-[18px] font-semibold text-white"
            onClick={async () => {
              await navigator.clipboard.writeText(url)
              setCopied(true)
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
          <button
            type="button"
            className="min-h-12 rounded-full border border-line px-4 py-2 text-[18px] font-semibold"
            onClick={() => {
              saveProject({ name, materialTotal, input })
              setSaved(true)
            }}
          >
            {saved ? "Saved on this device" : "Save on this device"}
          </button>
        </div>
      </div>
    </div>
  )
}
