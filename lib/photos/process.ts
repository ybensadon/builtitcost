import sharp from "sharp"

// Keep native buffers small on the 512 MiB Render instance. Upload
// processing still needs sharp; next/image optimization does not.
sharp.cache(false)
sharp.concurrency(1)

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"])
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024
export const MAX_PHOTOS = 6

export interface ProcessedPhoto {
  body: Buffer
  contentType: "image/jpeg"
  width: number
  height: number
}

export function assertPhotoFile(contentType: string, byteSize: number): void {
  if (!ALLOWED.has(contentType)) {
    throw new Error("Use a JPEG, PNG, or WebP photo.")
  }
  if (byteSize <= 0 || byteSize > MAX_PHOTO_BYTES) {
    throw new Error("Each photo must be under 8 MB.")
  }
}

/** Resize and drop metadata, including GPS, so stored files have no location EXIF. */
export async function processPhoto(input: Buffer): Promise<ProcessedPhoto> {
  const image = sharp(input, { failOn: "error" }).rotate()
  const resized = image.resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
  const body = await resized.jpeg({ quality: 82 }).toBuffer()
  const meta = await sharp(body).metadata()
  return {
    body,
    contentType: "image/jpeg",
    width: meta.width ?? 0,
    height: meta.height ?? 0,
  }
}
