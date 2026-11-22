import type { Metadata } from "next"
import { Fraunces, Source_Sans_3 } from "next/font/google"
import "./globals.css"
import { SITE_NAME } from "@/lib/site"

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
})

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4317"),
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
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  )
}
