"use client"

import { useState, type FormEvent } from "react"
import { submitQuoteRequest } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function QuoteForm({
  estimateSlug,
  projectType,
  zip,
  city,
  state,
}: {
  estimateSlug: string
  projectType: string
  zip: string
  city: string
  state: string
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setStatus("sending")
    setError("")
    const result = await submitQuoteRequest({
      estimateSlug,
      projectType,
      zip,
      city,
      state,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      message: String(form.get("message") ?? ""),
    })
    if (!result.ok) {
      setStatus("error")
      setError(result.error)
      return
    }
    setStatus("sent")
    event.currentTarget.reset()
  }

  if (status === "sent") {
    return (
      <p className="rounded-lg border border-border bg-secondary px-3 py-3 text-sm leading-6 text-secondary-foreground">
        Your request is saved in this app&apos;s database and is not shown on the public page. BuildItCost does not email contractors. A connected directory can use stored requests later.
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="quote-name">Name</Label>
          <Input id="quote-name" name="name" required autoComplete="name" maxLength={80} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="quote-email">Email</Label>
          <Input id="quote-email" name="email" type="email" required autoComplete="email" maxLength={120} />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="quote-phone">Phone, optional</Label>
        <Input id="quote-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="quote-message">What should a pro know?</Label>
        <textarea
          id="quote-message"
          name="message"
          maxLength={1000}
          rows={3}
          className="rounded-lg border border-input bg-card px-3 py-2 text-sm"
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Saving request…" : "Get quotes from local pros"}
      </Button>
    </form>
  )
}
