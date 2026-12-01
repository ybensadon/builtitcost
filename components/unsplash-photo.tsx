import { creditHref, creditName, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"

export function UnsplashPhoto({
  photo,
  width = 1200,
  height,
  alt,
  className = "",
  priority = false,
}: {
  photo: ProjectPhotoCredit
  width?: number
  height?: number
  alt?: string
  className?: string
  priority?: boolean
}) {
  return (
    <span className="relative block h-full w-full">
      {/* Hotlinked under the Unsplash License. The credit pill is the required attribution. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={unsplashSrc(photo, width, height)}
        alt={alt || photo.title}
        className={className}
        loading={priority ? "eager" : "lazy"}
      />
      <a
        href={creditHref(photo)}
        className="absolute bottom-2.5 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-black/40 px-2 py-1 text-[10px] leading-none text-white/90 backdrop-blur"
      >
        {creditName(photo)} · Unsplash
      </a>
    </span>
  )
}
