import Image from "next/image"
import type { StockPhoto } from "@/data/stock-photos"

export function ProjectPhoto({
  photo,
  alt,
  priority = false,
  sizes,
}: {
  photo: StockPhoto
  alt: string
  priority?: boolean
  sizes: string
}) {
  return (
    <figure className="sketch-frame overflow-hidden rounded-xl border border-border bg-[#f7f3ea]">
      <div className="relative aspect-[4/3] w-full">
        <Image src={photo.file} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      </div>
      <figcaption className="px-2 py-1.5 text-xs leading-5 text-muted-foreground">
        Photo: {photo.author}.{" "}
        <a href={photo.sourceUrl} className="underline underline-offset-2">{photo.license}</a>
        {photo.license !== "Public domain" && photo.license !== "CC0" ? (
          <>
            {" "}
            <a href={photo.licenseUrl} className="underline underline-offset-2">license</a>
          </>
        ) : null}
        .
      </figcaption>
    </figure>
  )
}

export function needsCredit(photo: StockPhoto): boolean {
  return photo.license !== "Public domain" && photo.license !== "CC0"
}
