import { ImageResponse } from "next/og"
import { floorFinishes, swatch, wallFinishes } from "@/lib/finishes"
import { getEstimate } from "@/lib/estimates-store"
import { formatMoney } from "@/lib/format"

export const alt = "BuildItCost estimate with a dimensioned room sketch"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const estimate = await getEstimate(slug).catch(() => null)
  const rooms = estimate?.input.sketch.rooms ?? []
  const room = rooms.length
    ? rooms.reduce((best, item) => (item.length * item.width > best.length * best.width ? item : best))
    : undefined
  const length = room?.length || estimate?.input.lengthFt || 0
  const width = room?.width || estimate?.input.widthFt || 0
  const floor = estimate ? swatch(floorFinishes, estimate.input.finishes.floor).color : "#c4a574"
  const wall = estimate ? swatch(wallFinishes, estimate.input.finishes.wall).color : "#f4efe6"
  const title = estimate?.title ?? "BuildItCost material estimate"
  const total = estimate ? formatMoney(estimate.materialTotal) : ""
  const labor = estimate ? `${formatMoney(estimate.laborLow)}–${formatMoney(estimate.laborHigh)} labor` : ""

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f3efe6",
          color: "#1d1a16",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 680, padding: 56 }}>
          <div style={{ fontSize: 28, letterSpacing: 2, color: "#6e2e1a" }}>BUILDITCOST</div>
          <div style={{ fontSize: 48, lineHeight: 1.15, marginTop: 24 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 28 }}>{total} materials</div>
          <div style={{ fontSize: 24, marginTop: 12, color: "#5e574c" }}>{labor}</div>
          <div style={{ fontSize: 22, marginTop: 28, color: "#5e574c" }}>
            {length && width ? `${length} ft by ${width} ft, generated from the saved dimensions` : "Planning estimate"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 48, width: 520 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              border: "8px solid #234036",
              background: floor,
              height: 360,
              justifyContent: "space-between",
              padding: 24,
            }}
          >
            <div style={{ display: "flex", height: 36, background: wall }} />
            <div style={{ display: "flex", fontSize: 32, color: "#1d1a16" }}>
              {length} ft × {width} ft
            </div>
            <div style={{ display: "flex", height: 18, background: "#6e2e1a" }} />
          </div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 22, color: "#5e574c" }}>
            Floor plan and finish colors from this estimate
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
