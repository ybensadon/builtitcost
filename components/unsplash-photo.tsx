import { creditHref, creditLabel, creditPillName, unsplashHref, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

/** Faint corner wash so the credit stays readable on bright photos. */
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
  // CLEANUP item 7: small, faint, text-only credit (no pill), still a real link with a 24 px hit area.
  const edge = corner === "start" ? "ml-1.5 mt-1.5" : "mr-1.5 mt-1.5"
  return (
    <span className={`photo-credit z-30 inline-flex max-w-[calc(100%-0.75rem)] items-center text-white/70 [text-shadow:0_1px_1px_rgba(0,0,0,.4)] ${edge} ${className}`}>
      <a href={creditHref(photo)} title={label} className="inline-flex min-h-6 min-w-0 items-center text-[10px] leading-none font-medium">
        <span className="min-w-0 truncate">{creditPillName(photo)}</span>
      </a>
      <span aria-hidden="true" className="inline-flex min-h-6 shrink-0 items-center px-[3px] text-[10px] leading-none">/</span>
      <a href={unsplashHref()} title="Unsplash" className="inline-flex min-h-6 shrink-0 items-center text-[10px] leading-none font-medium">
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
  fill = false,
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
  /** Cover a positioned parent so overlay text can sit on the photo. */
  fill?: boolean
  /** end is the top-right corner. start is the top-left, used when the top-right is already taken. */
  corner?: "end" | "start"
}) {
  const place = corner === "start" ? "top-0 left-0" : "top-0 right-0"
  return (
    <span className={fill ? "absolute inset-0 block" : "relative block h-full w-full"}>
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
