import { creditHref, creditLabel, creditPillName, unsplashHref, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

/** Faint corner wash so the credit stays readable on bright photos. Not a box behind the name. */
export function PhotoScrim({ corner = "end" }: { corner?: "end" | "start" }) {
  const at = corner === "start" ? "0% 0%" : "100% 0%"
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ background: `radial-gradient(ellipse at ${at}, rgb(0 0 0 / 0.5) 0%, rgb(0 0 0 / 0.22) 34%, transparent 66%)` }}
    />
  )
}

export function PhotoCredit({ photo, className = "", corner = "end" }: { photo: ProjectPhotoCredit; className?: string; corner?: "end" | "start" }) {
  const label = creditLabel(photo)
  const edge = corner === "start" ? "pl-2" : "pr-2"
  return (
    <span className={`z-30 flex h-8 max-w-full items-stretch text-[10px] leading-none font-medium text-white/80 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)] ${className}`}>
      <a href={creditHref(photo)} title={label} className={`flex min-w-0 items-start pt-2 ${corner === "start" ? edge : "pl-2"}`}>
        <span className="min-w-0 truncate">{creditPillName(photo)}</span>
      </a>
      <span aria-hidden="true" className="flex shrink-0 items-start px-[3px] pt-2">/</span>
      <a href={unsplashHref()} title="Unsplash" className={`flex shrink-0 items-start pt-2 ${corner === "start" ? "pr-2" : edge}`}>
        Unsplash
      </a>
    </span>
  )
}

export function UnsplashPhoto({
  photo,
  width = 1200,
  height,
  alt,
  className = "",
  priority = false,
  linked = false,
  corner = "end",
}: {
  photo: ProjectPhotoCredit
  width?: number
  height?: number
  alt?: string
  className?: string
  priority?: boolean
  /** Real link. Leave false when a parent link or button would nest it; place PhotoCredit beside that control instead. */
  linked?: boolean
  /** end is the top-right corner. start is the top-left, used when the top-right is already taken. */
  corner?: "end" | "start"
}) {
  const place = corner === "start" ? "top-0 left-0" : "top-0 right-0"
  return (
    <span className="relative block h-full w-full">
      {/* Hotlinked under the Unsplash License. The credit is a real link unless it would sit inside another link. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={unsplashSrc(photo, width, height)}
        alt={alt || photo.title}
        className={className}
        loading={priority ? "eager" : "lazy"}
      />
      <PhotoScrim corner={corner} />
      {linked ? <PhotoCredit photo={photo} corner={corner} className={`absolute ${place}`} /> : null}
    </span>
  )
}
