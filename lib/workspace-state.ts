import { createInput } from "@/lib/estimate"
import type { EstimateInput, LineEdit, ProjectType, SketchModel } from "@/lib/types"

export type WorkspaceAction =
  | { type: "replace"; input: EstimateInput }
  | { type: "patch"; patch: Partial<EstimateInput> }
  | { type: "setProject"; projectType: ProjectType }
  | { type: "setSketch"; sketch: SketchModel }
  | { type: "editLine"; id: string; edit: Partial<LineEdit> }
  | { type: "addCustom" }
  | { type: "updateCustom"; id: string; patch: Partial<EstimateInput["customLines"][number]> }
  | { type: "removeCustom"; id: string }
  | { type: "toggleStep"; id: string; checked: boolean }
  | { type: "resetEdits" }

function syncPrimary(input: EstimateInput): EstimateInput {
  if (!input.useSketch || input.sketch.rooms.length === 0) return input
  const primary = input.sketch.rooms.reduce((best, room) =>
    room.length * room.width > best.length * best.width ? room : best,
  )
  return { ...input, lengthFt: primary.length, widthFt: primary.width }
}

export function workspaceReducer(state: EstimateInput, action: WorkspaceAction): EstimateInput {
  switch (action.type) {
    case "replace":
      return action.input
    case "setProject":
      return createInput(action.projectType, {
        city: state.city,
        state: state.state,
        zip: state.zip,
        regionId: state.regionId,
        sharePhotos: state.sharePhotos,
        photoIds: state.photoIds,
      })
    case "setSketch":
      return syncPrimary({ ...state, sketch: action.sketch })
    case "patch": {
      let next: EstimateInput = { ...state, ...action.patch }
      if (
        (action.patch.lengthFt != null || action.patch.widthFt != null) &&
        next.useSketch &&
        next.sketch.rooms.length > 0
      ) {
        const rooms = next.sketch.rooms.map((room) => ({ ...room }))
        const index = rooms.reduce(
          (best, room, i) => (room.length * room.width > rooms[best].length * rooms[best].width ? i : best),
          0,
        )
        rooms[index] = {
          ...rooms[index],
          length: action.patch.lengthFt ?? rooms[index].length,
          width: action.patch.widthFt ?? rooms[index].width,
        }
        next = { ...next, sketch: { ...next.sketch, rooms } }
      }
      return next
    }
    case "editLine":
      return {
        ...state,
        edits: {
          ...state.edits,
          [action.id]: { ...state.edits[action.id], ...action.edit },
        },
      }
    case "addCustom":
      return {
        ...state,
        customLines: [
          ...state.customLines,
          {
            id: `custom-${Date.now()}`,
            name: "New material",
            category: "Custom",
            unit: "each",
            quantity: 1,
            unitPrice: 0,
          },
        ],
      }
    case "updateCustom":
      return {
        ...state,
        customLines: state.customLines.map((line) =>
          line.id === action.id ? { ...line, ...action.patch } : line,
        ),
      }
    case "removeCustom":
      return { ...state, customLines: state.customLines.filter((line) => line.id !== action.id) }
    case "toggleStep": {
      const has = state.checkedSteps.includes(action.id)
      return {
        ...state,
        checkedSteps: action.checked
          ? has
            ? state.checkedSteps
            : [...state.checkedSteps, action.id]
          : state.checkedSteps.filter((id) => id !== action.id),
      }
    }
    case "resetEdits":
      return { ...state, edits: {}, customLines: [] }
    default:
      return state
  }
}
