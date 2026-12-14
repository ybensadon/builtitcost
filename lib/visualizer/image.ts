/**
 * Upload re-encode and download stamp. Re-encoding drops EXIF, GPS and every other metadata block even when the
 * browser already did (DESIGN 11.7). Image bytes and filenames are never logged.
 */
import sharp from "sharp"
import { LONG_EDGE, MAX_UPLOAD_BYTES, MIN_SHORT_SIDE } from "./config"

sharp.cache(false)
sharp.concurrency(1)

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"])

export class VizImageError extends Error {
  constructor(public code: "type" | "small" | "decode", message: string) {
    super(message)
  }
}

export const FILE_MESSAGE = "This file can't be used. Use a JPG, PNG, HEIC or WebP under 15 MB."

export function checkUploadFile(contentType: string, byteSize: number): void {
  if (!ALLOWED.has(contentType) || byteSize <= 0 || byteSize > MAX_UPLOAD_BYTES) throw new VizImageError("type", FILE_MESSAGE)
}

export interface CleanImage {
  body: Buffer
  width: number
  height: number
}

/** Auto-rotate, cap the long edge at 2048 px, re-encode as JPEG with no metadata, and check the short side. */
export async function cleanUpload(input: Buffer): Promise<CleanImage> {
  let body: Buffer
  try {
    body = await sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer()
  } catch {
    throw new VizImageError("decode", FILE_MESSAGE)
  }
  const meta = await sharp(body).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  if (Math.min(width, height) < Math.min(MIN_SHORT_SIDE, LONG_EDGE)) {
    // A 2048 px long edge can leave a short side under 800 only for very wide panoramas; those are refused too.
    throw new VizImageError("small", "This photo is too small. Use one at least 800 px on the short side.")
  }
  return { body, width, height }
}

/** Resize a render back to the original's exact size so the compare slider lines up pixel for pixel. */
export async function registerToOriginal(render: Buffer, width: number, height: number): Promise<Buffer> {
  return sharp(render).resize({ width, height, fit: "fill" }).jpeg({ quality: 88 }).toBuffer()
}

export const WATERMARK_TEXT = "AI preview · BuildItCost"

/** A small, faint "AI preview · BuildItCost" mark in the bottom-right corner, JPEG with no EXIF. */
export async function stampDownload(input: Buffer): Promise<Buffer> {
  const meta = await sharp(input).metadata()
  const width = meta.width ?? 1024
  const height = meta.height ?? 768
  const size = Math.max(12, Math.round(width / 70))
  const pad = Math.round(size * 0.9)
  const boxW = Math.round(size * 13)
  const boxH = Math.round(size * 1.8)
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + boxW + '" height="' + boxH + '">' +
    '<text x="' + (boxW - 2) + '" y="' + Math.round(boxH * 0.72) + '" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="' + size +
    '" font-weight="700" fill="#ffffff" fill-opacity="0.72" stroke="#000000" stroke-opacity="0.28" stroke-width="' + Math.max(1, size / 14) + '">' +
    WATERMARK_TEXT.replace("·", "&#183;") + "</text></svg>"
  return sharp(input)
    .composite([{ input: Buffer.from(svg), left: Math.max(0, width - boxW - pad), top: Math.max(0, height - boxH - pad) }])
    .jpeg({ quality: 88 })
    .toBuffer()
}
