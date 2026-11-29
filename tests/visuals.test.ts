import { describe, expect, it } from "vitest"
import { stockPhotos } from "@/data/stock-photos"
import { PROJECT_TYPES } from "@/lib/types"
import { sketchAlt } from "@/components/dimension-sketch"
import { pickProjectPhoto } from "@/lib/project-photo"
import { samples } from "@/data/samples"

describe("project visuals", () => {
  it("gives every project type a non-empty sketch description", () => {
    for (const projectType of PROJECT_TYPES) {
      const alt = sketchAlt({ projectType, lengthFt: 12, widthFt: 10, heightFt: 8, variant: "", floorArea: 120 })
      expect(alt.length).toBeGreaterThan(12)
    }
  })

  it("records a source, author, and license for every hosted photo", () => {
    expect(stockPhotos.length).toBeGreaterThan(10)
    for (const photo of stockPhotos) {
      expect(photo.file.startsWith("/media/")).toBe(true)
      expect(photo.sourceUrl).toContain("commons.wikimedia.org")
      expect(photo.author.length).toBeGreaterThan(1)
      expect(photo.license.length).toBeGreaterThan(2)
      expect(photo.license.toLowerCase()).not.toContain("nc")
      expect(photo.alt.length).toBeGreaterThan(12)
    }
  })

  it("assigns a photo or leaves a sketch fallback without throwing", () => {
    let photos = 0
    for (const sample of samples) {
      const photo = pickProjectPhoto(sample.projectType, sample.variant || "", sample.shortId, undefined, sample.floorMaterial)
      if (photo) photos += 1
    }
    expect(photos).toBeGreaterThan(40)
    expect(photos).toBeLessThan(samples.length)
  })
})