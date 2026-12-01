import { createHash, createHmac } from "crypto"
import { mkdir, readFile, unlink, writeFile } from "fs/promises"
import path from "path"

export interface StoredObject {
  key: string
  body: Buffer
  contentType: string
}

export interface PhotoStorage {
  put(key: string, body: Buffer, contentType: string): Promise<void>
  get(key: string): Promise<StoredObject | null>
  /** Removes the object. Resolves when it is gone or was already missing. */
  delete(key: string): Promise<"removed" | "already-missing">
}

export function photoStorage(): PhotoStorage {
  const mode = process.env.PHOTO_STORAGE?.trim().toLowerCase()
  if (mode === "s3") return s3Storage()
  if (process.env.NODE_ENV === "production") return unconfiguredStorage()
  return localDisk()
}

function unconfiguredStorage(): PhotoStorage {
  const message =
    "Photo storage is not configured. Set PHOTO_STORAGE=s3 and the S3_* variables. Production does not write uploads to the server disk."
  return {
    async put() {
      throw new Error(message)
    },
    async get() {
      return null
    },
    async delete() {
      return "already-missing"
    },
  }
}

function localRoot(): string {
  return path.join(process.cwd(), "uploads")
}

function localDisk(): PhotoStorage {
  return {
    async put(key, body) {
      const file = path.join(localRoot(), key)
      await mkdir(path.dirname(file), { recursive: true })
      await writeFile(file, body)
    },
    async get(key) {
      try {
        const body = await readFile(path.join(localRoot(), key))
        return { key, body, contentType: "image/jpeg" }
      } catch {
        return null
      }
    },
    async delete(key) {
      try {
        await unlink(path.join(localRoot(), key))
        return "removed"
      } catch (error) {
        if (isMissing(error)) return "already-missing"
        throw error
      }
    },
  }
}

function isMissing(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT"
}

function s3Storage(): PhotoStorage {
  const endpoint = required("S3_ENDPOINT")
  const bucket = required("S3_BUCKET")
  const region = process.env.S3_REGION?.trim() || "us-east-1"
  const accessKey = required("S3_ACCESS_KEY_ID")
  const secretKey = required("S3_SECRET_ACCESS_KEY")
  return {
    async put(key, body, contentType) {
      await s3Request({ method: "PUT", endpoint, bucket, region, accessKey, secretKey, key, body, contentType })
    },
    async get(key) {
      const response = await s3Request({ method: "GET", endpoint, bucket, region, accessKey, secretKey, key })
      if (response.status === 404) return null
      if (!response.ok) throw new Error(`S3 read failed (${response.status}).`)
      const bytes = Buffer.from(await response.arrayBuffer())
      return { key, body: bytes, contentType: response.headers.get("content-type") || "image/jpeg" }
    },
    async delete(key) {
      const response = await s3Request({ method: "DELETE", endpoint, bucket, region, accessKey, secretKey, key })
      if (response.status === 404) return "already-missing"
      if (!response.ok) throw new Error(`S3 delete failed (${response.status}).`)
      return "removed"
    },
  }
}

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`${name} is required when PHOTO_STORAGE=s3.`)
  return value
}

async function s3Request(options: {
  method: "GET" | "PUT" | "DELETE"
  endpoint: string
  bucket: string
  region: string
  accessKey: string
  secretKey: string
  key: string
  body?: Buffer
  contentType?: string
}): Promise<Response> {
  const base = new URL(options.endpoint)
  const host = base.host
  const pathStyle = `${base.pathname.replace(/\/$/, "")}/${options.bucket}/${options.key}`
  const url = `${base.protocol}//${host}${pathStyle}`
  const now = new Date()
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "")
  const dateStamp = amzDate.slice(0, 8)
  const payloadHash = createHash("sha256").update(options.body ?? Buffer.alloc(0)).digest("hex")
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date"
  const canonical = [
    options.method,
    pathStyle,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n")
  const scope = `${dateStamp}/${options.region}/s3/aws4_request`
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${scope}\n${createHash("sha256").update(canonical).digest("hex")}`
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${options.secretKey}`, dateStamp), options.region), "s3"),
    "aws4_request",
  )
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex")
  const authorization = `AWS4-HMAC-SHA256 Credential=${options.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  return fetch(url, {
    method: options.method,
    headers: {
      Authorization: authorization,
      "x-amz-date": amzDate,
      "x-amz-content-sha256": payloadHash,
      ...(options.contentType ? { "Content-Type": options.contentType } : {}),
    },
    body: options.body ? new Uint8Array(options.body) : undefined,
  })
}

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest()
}
