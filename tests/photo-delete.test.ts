import { mkdtemp, readFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { afterEach, describe, expect, it } from "vitest"
import { canDeletePhoto, photoOwnerHash } from "@/lib/photos/owner"
import { photoStorage } from "@/lib/photos/storage"

describe("photo ownership", () => {
  it("lets only the uploader's session delete a photo", () => {
    const hash = photoOwnerHash("uploader-session-token-0123456789")
    expect(canDeletePhoto(hash, "uploader-session-token-0123456789", "abc")).toBe(true)
    expect(canDeletePhoto(hash, "someone-else-session-token-0123456789", "abc")).toBe(false)
    expect(canDeletePhoto(hash, undefined, "abc")).toBe(false)
    expect(canDeletePhoto(null, "uploader-session-token-0123456789", "abc")).toBe(false)
  })

  it("allows the one unowned test photo to be removed and no other unowned photo", () => {
    expect(canDeletePhoto(null, undefined, "cmx5cnhbw0000r23stt0ykyqk")).toBe(true)
    expect(canDeletePhoto(null, undefined, "someotherphotoid")).toBe(false)
  })
})

describe("local photo delete", () => {
  const previous = process.env.PHOTO_STORAGE
  afterEach(() => {
    if (previous === undefined) delete process.env.PHOTO_STORAGE
    else process.env.PHOTO_STORAGE = previous
  })

  it("removes a local file and treats a second delete as already missing", async () => {
    delete process.env.PHOTO_STORAGE
    const dir = await mkdtemp(path.join(tmpdir(), "photo-delete-"))
    const storage = photoStorage()
    const key = path.relative(path.join(process.cwd(), "uploads"), path.join(dir, "nope"))
    await storage.put("unit-delete.jpg", Buffer.from("jpeg"), "image/jpeg")
    expect(await storage.delete("unit-delete.jpg")).toBe("removed")
    expect(await storage.delete("unit-delete.jpg")).toBe("already-missing")
    await expect(readFile(path.join(process.cwd(), "uploads", "unit-delete.jpg"))).rejects.toThrow()
    expect(dir).toBeTruthy()
    expect(key).toBeTruthy()
  })
})
