import { creditHref, creditLabel, creditPillName, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

export function PhotoCredit({ photo, className = "" }: { photo: ProjectPhotoCredit; className?: string }) {
  const label = creditLabel(photo)
  return (
    <a
      href={creditHref(photo)}
      title={label}
      aria-label={label}
      className={`z-30 inline-flex max-w-[calc(100%-1.25rem)] items-center gap-1 rounded-full bg-black/55 py-1 pr-2 pl-1.5 text-[11px] leading-none text-white/95 backdrop-blur ${className}`}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-3 shrink-0" fill="currentColor">
        <path fillRule="evenodd" d="M20.8 18.1c0 2.7-2.2 4.8-4.8 4.8s-4.8-2.1-4.8-4.8c0-2.7 2.2-4.8 4.8-4.8 2.7.1 4.8 2.2 4.8 4.8zM32 10.7v14.9c0 2.3-1.9 4.3-4.3 4.3H4.3C1.9 29.9 0 28 0 25.6v-15c0-2.3 1.9-4.3 4.3-4.3H8L8.8 4c.4-1.1 1.7-2 2.9-2h8.6c1.2 0 2.5.9 2.9 2l.8 2.4h3.7c2.4 0 4.3 1.9 4.3 4.3zm-8.6 7.5c0-4.1-3.3-7.5-7.5-7.5-4.1 0-7.5 3.4-7.5 7.5s3.3 7.5 7.5 7.5c4.2-.1 7.5-3.4 7.5-7.5z" />
      </svg>
      <span className="min-w-0 truncate">{creditPillName(photo)}</span>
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
