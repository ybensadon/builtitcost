import { creditHref, creditName, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

export function PhotoCredit({ photo, className = "" }: { photo: ProjectPhotoCredit; className?: string }) {
  return (
    <a
      href={creditHref(photo)}
      className={`z-30 inline-block max-w-[min(46%,10.5rem)] truncate whitespace-nowrap rounded-full bg-black/55 px-2 py-1 text-[11px] leading-none text-white/90 backdrop-blur ${className}`}
    >
      {creditName(photo)} · Unsplash
    </a>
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
  const place = corner === "start" ? "top-2 left-2" : "top-2 right-2"
  return (
    <span className="relative block h-full w-full">
      {/* Hotlinked under the Unsplash License. The pill is a real link unless it would sit inside another link. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={unsplashSrc(photo, width, height)}
        alt={alt || photo.title}
        className={className}
        loading={priority ? "eager" : "lazy"}
      />
      {linked ? <PhotoCredit photo={photo} className={`absolute ${place}`} /> : null}
    </span>
  )
}
