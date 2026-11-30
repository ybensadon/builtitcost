import { ImageResponse } from "next/og"

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

export function resourceOg(kicker: string, title: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f3efe6",
          color: "#1d1a16",
          fontFamily: "Georgia, serif",
          padding: 56,
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 3, color: "#6e2e1a" }}>{`BUILDITCOST  ·  ${kicker}`}</div>
        <div style={{ fontSize: 56, lineHeight: 1.12, marginTop: 32, maxWidth: 1040 }}>{title}</div>
        <div style={{ marginTop: "auto", fontSize: 26, color: "#5e574c" }}>Quantities you can check. Dollar figures only with a source.</div>
      </div>
    ),
    { ...ogSize },
  )
}
