"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { updateTag } from "next/cache"
import { ADMIN_COOKIE, adminCookieValue, isAdmin, secretMatches } from "@/lib/admin-auth"
import { applyPhotoReview, applyReview, type PhotoReviewAction, type ReviewAction } from "@/lib/admin-store"
import { RATE_LIMIT_MESSAGE, takeRate } from "@/lib/rate-limit"
import { requestIdentity } from "@/lib/request-identity"
import { clearGoneCache } from "@/lib/gone"

const ACTIONS = new Set<ReviewAction>(["keep-private", "make-public", "unpublish", "delete"])

export async function adminLogin(formData: FormData): Promise<void> {
  const identity = await requestIdentity()
  const rate = await takeRate("adminLogin", [identity.ipHash])
  if (!rate.ok) redirect(`/admin/reviews?error=${encodeURIComponent(RATE_LIMIT_MESSAGE)}`)
  const secret = String(formData.get("secret") ?? "")
  const value = adminCookieValue()
  if (!value || !secretMatches(secret)) redirect("/admin/reviews?error=That+secret+did+not+match.")
  const jar = await cookies()
  jar.set(ADMIN_COOKIE, value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 8,
  })
  redirect("/admin/reviews")
}

export async function adminLogout(): Promise<void> {
  const jar = await cookies()
  jar.delete({ name: ADMIN_COOKIE, path: "/admin" })
  redirect("/admin/reviews")
}

export async function reviewAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/reviews")
  const slug = String(formData.get("slug") ?? "")
  const action = String(formData.get("action") ?? "") as ReviewAction
  const back = String(formData.get("back") ?? "/admin/reviews")
  const target = back.startsWith("/admin/reviews") ? back : "/admin/reviews"
  if (!slug || !ACTIONS.has(action)) redirect(target)
  const outcome = await applyReview(slug, action, "ui")
  updateTag("estimates")
  updateTag(`estimate:${slug}`)
  clearGoneCache()
  const join = target.includes("?") ? "&" : "?"
  redirect(`${target}${join}${outcome.ok ? "done" : "error"}=${encodeURIComponent(`${slug}: ${outcome.message}`)}`)
}

const PHOTO_ACTIONS = new Set<PhotoReviewAction>(["approve", "delete"])

export async function photoReviewAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/reviews")
  const id = String(formData.get("id") ?? "")
  const action = String(formData.get("action") ?? "") as PhotoReviewAction
  const back = String(formData.get("back") ?? "/admin/reviews")
  const target = back.startsWith("/admin/reviews") ? back : "/admin/reviews"
  if (!id || !PHOTO_ACTIONS.has(action)) redirect(target)
  const outcome = await applyPhotoReview(id, action, "ui")
  updateTag("estimates")
  const join = target.includes("?") ? "&" : "?"
  redirect(`${target}${join}${outcome.ok ? "done" : "error"}=${encodeURIComponent(`photo ${id}: ${outcome.message}`)}`)
}
