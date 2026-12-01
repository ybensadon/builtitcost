import { cookies } from "next/headers"
import { PHOTO_SESSION_COOKIE, newPhotoSessionToken } from "@/lib/photos/owner"

const MAX_AGE = 60 * 60 * 24 * 400

export async function photoSessionToken(): Promise<string | undefined> {
  const jar = await cookies()
  const value = jar.get(PHOTO_SESSION_COOKIE)?.value
  return value && value.length >= 32 ? value : undefined
}

/** Reuse this browser's photo session, or start one and set the cookie. */
export async function ensurePhotoSession(): Promise<string> {
  const existing = await photoSessionToken()
  if (existing) return existing
  const token = newPhotoSessionToken()
  const jar = await cookies()
  jar.set(PHOTO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  })
  return token
}
