import type { Metadata, Viewport } from "next"
import { Fraunces, Source_Sans_3 } from "next/font/google"
import "./globals.css"
import { SITE_NAME, siteUrl } from "@/lib/site"

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
})

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME} — remodel material takeoffs`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Sketch a remodel, count the materials with waste, price them at three quality levels, and publish a shareable estimate.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full max-w-full flex-col overflow-x-clip bg-background text-foreground">{children}</body>
    </html>
  )
}
