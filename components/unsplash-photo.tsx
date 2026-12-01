import { creditHref, creditName, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

export function UnsplashPhoto({
  photo,
  width = 1200,
  height,
  alt,
  className = "",
  priority = false,
  linked = false,
}: {
  photo: ProjectPhotoCredit
  width?: number
  height?: number
  alt?: string
  className?: string
  priority?: boolean
  /** Real link. Leave false inside a card link or a button so the credit is not a nested anchor. */
  linked?: boolean
}) {
  const creditClass = "absolute bottom-2.5 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-black/40 px-2 py-1 text-[10px] leading-none text-white/90 backdrop-blur pointer-events-auto"
  const credit = `${creditName(photo)} · Unsplash`
  return (
    <span className="relative block h-full w-full">
      {/* Hotlinked under the Unsplash License. Footer credits are always links; the pill links only when it is not inside another link. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={unsplashSrc(photo, width, height)}
        alt={alt || photo.title}
        className={className}
        loading={priority ? "eager" : "lazy"}
      />
      {linked ? (
        <a href={creditHref(photo)} className={creditClass}>{credit}</a>
      ) : (
        <span className={`${creditClass} pointer-events-none`}>{credit}</span>
      )}
    </span>
  )
}
