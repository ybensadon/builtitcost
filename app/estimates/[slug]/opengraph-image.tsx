import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import sharp from "sharp"
import { getEstimate } from "@/lib/estimates-store"
import { formatMoney } from "@/lib/format"
import { pickProjectPhoto } from "@/lib/project-photo"
import { projectSizeLabel } from "@/lib/size-label"

export const alt = "BuildItCost estimate with a dimensioned sketch"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const estimate = await getEstimate(slug).catch(() => null)
  const title = estimate?.title ?? "BuildItCost material estimate"
  const total = estimate ? formatMoney(estimate.materialTotal) : ""
  const labor = estimate ? `${formatMoney(estimate.laborLow)}–${formatMoney(estimate.laborHigh)} labor` : ""
  const sizeLabel = estimate ? projectSizeLabel(estimate.input, estimate.floorArea) : ""
  const photo = estimate
    ? pickProjectPhoto(estimate.projectType, estimate.input.variant || "", estimate.slug, undefined, estimate.input.floorMaterial)
    : null
  let photoSrc = ""
  if (photo) {
    const file = path.join(process.cwd(), "public", photo.file.replace(/^\//, ""))
    const jpeg = await sharp(await readFile(file)).rotate().resize(640, 480, { fit: "cover" }).jpeg({ quality: 70 }).toBuffer()
    photoSrc = `data:image/jpeg;base64,${jpeg.toString("base64")}`
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fcfaf5", color: "#1a1a1a", fontFamily: "Georgia, serif" }}>
        <div style={{ display: "flex", flexDirection: "column", width: photoSrc ? 640 : 720, padding: 48 }}>
          <div style={{ fontSize: 24, letterSpacing: 2, color: "#6e2e1a" }}>BUILDITCOST</div>
          <div style={{ fontSize: 40, lineHeight: 1.15, marginTop: 20 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 24 }}>{total} materials</div>
          <div style={{ fontSize: 22, marginTop: 10, color: "#5c564c" }}>{labor}</div>
          <div style={{ fontSize: 24, marginTop: 28 }}>{sizeLabel}</div>
        </div>
        <div style={{ display: "flex", width: photoSrc ? 560 : 480, padding: 36, alignItems: "center" }}>
          {photoSrc ? (
            <img src={photoSrc} alt="" width={520} height={390} style={{ width: 520, height: 390, objectFit: "cover", border: "8px solid #234036" }} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", border: "8px solid #234036", background: "#ffffff", width: 400, height: 360, justifyContent: "center", padding: 28 }}>
              <div style={{ fontSize: 28, color: "#6e2e1a" }}>Dimensioned sketch</div>
              <div style={{ fontSize: 40, marginTop: 16 }}>{sizeLabel}</div>
            </div>
          )}
        </div>
      </div>
    ),
    { ...size },
  )
}
