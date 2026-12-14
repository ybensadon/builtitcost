/** Builds an EstimateInput from /api/estimate query parameters (see app/api/estimate/route.ts). */
import { EstimateInputError, type EstimateInput, type RoomTypeKey } from "./types"

function parseRooms(value: string | null): Partial<Record<RoomTypeKey, number>> {
  const rooms: Partial<Record<RoomTypeKey, number>> = {}
  for (const part of (value ?? "").split(",")) {
    const [key, count] = part.split(":").map((item) => item.trim())
    if (key) rooms[key as RoomTypeKey] = Number(count ?? 1)
  }
  return rooms
}

export function inputFromQuery(params: URLSearchParams): EstimateInput {
  const job = params.get("job")
  const location = {
    ...(params.get("zip") ? { zip: params.get("zip")! } : {}),
    ...(params.get("city") ? { city: params.get("city")! } : {}),
    ...(params.get("state") ? { state: params.get("state")! } : {}),
  }
  const opt = (name: string) => params.get(name) ?? undefined
  if (job === "roofing") {
    return {
      job,
      size: Number(params.get("size") ?? NaN),
      option: opt("option"),
      tearOff: opt("tearOff") as "none" | "one-layer" | undefined,
      decking: opt("decking") as "none" | "replace" | undefined,
      location,
    }
  }
  if (job === "flooring") {
    return {
      job,
      size: Number(params.get("size") ?? NaN),
      option: opt("option"),
      removal: opt("removal") as "none" | "carpet" | "tile" | undefined,
      subfloor: opt("subfloor") as "none" | "replace" | undefined,
      location,
    }
  }
  if (job === "painting") {
    const highCeilings = params.has("highCeilings") ? ["1", "true", "yes"].includes(params.get("highCeilings")!.toLowerCase()) : undefined
    if (params.get("mode") === "room-size") {
      return {
        job,
        mode: "room-size",
        roomSizes: (params.get("roomSizes") ?? "").split(",").filter(Boolean).map(Number),
        scope: opt("scope") as "walls" | "walls-trim-ceiling" | undefined,
        highCeilings,
        location,
      }
    }
    return { job, mode: "rooms", rooms: parseRooms(params.get("rooms")), highCeilings, location }
  }
  throw new EstimateInputError("job", "job must be roofing, painting or flooring.")
}

