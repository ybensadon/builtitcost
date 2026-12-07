import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "My projects",
  robots: { index: false, follow: false },
}

export default function MyProjectsLayout({ children }: { children: React.ReactNode }) {
  return children
}
