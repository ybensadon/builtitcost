import { createHash, randomBytes } from "crypto"

export const PHOTO_SESSION_COOKIE = "bic_photo_session"

/** Uploaded before session ownership. Removed by the delete path once, and not deletable by other visitors. */
export const LEGACY_TEST_PHOTO_ID = "cmx5cnhbw0000r23stt0ykyqk"

export function newPhotoSessionToken(): string {
  return randomBytes(32).toString("base64url")
}

export function photoOwnerHash(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function canDeletePhoto(ownerTokenHash: string | null, token: string | undefined, id: string): boolean {
  if (id === LEGACY_TEST_PHOTO_ID && !ownerTokenHash) return true
  if (!ownerTokenHash || !token) return false
  return ownerTokenHash === photoOwnerHash(token)
}
