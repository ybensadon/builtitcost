"use client"

import { useEffect, useRef, useState } from "react"
import type { Object3D } from "three"
import type { EstimateInput } from "@/lib/types"
import { cabinetFinishes, floorFinishes, roofFinishes, swatch, wallFinishes } from "@/lib/finishes"
import { wallSegment } from "@/lib/geometry"
import { IsoPreview } from "@/components/iso-preview"

export function RoomPreview({ input }: { input: EstimateInput }) {
  const host = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let cancelled = false
    let cleanup = () => {}

    ;(async () => {
      try {
      const THREE = await import("three")
      if (cancelled || !host.current) return
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(element.clientWidth, element.clientHeight)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      element.replaceChildren(renderer.domElement)

      const scene = new THREE.Scene()
      scene.background = new THREE.Color("#efe8dc")
      const rooms = input.sketch.rooms.length
        ? input.sketch.rooms
        : [{ id: "box", name: "Room", x: 0, y: 0, length: input.lengthFt || 12, width: input.widthFt || 10 }]
      const floorColor = swatch(floorFinishes, input.finishes.floor).color
      const wallColor = swatch(wallFinishes, input.finishes.wall).color
      const cabinetColor = swatch(cabinetFinishes, input.finishes.cabinet).color
      const roofColor = swatch(roofFinishes, input.finishes.roof).color
      const height = input.projectType === "roofing" ? 8 : Math.max(input.projectType === "deck" ? input.heightFt : input.heightFt, input.projectType === "deck" ? 0 : 7)

      const disposables: { dispose: () => void }[] = []
      const add = (geometry: { dispose: () => void }, material: { dispose: () => void }, mesh: Object3D) => {
        disposables.push(geometry, material)
        scene.add(mesh)
      }

      let minX = Infinity
      let minZ = Infinity
      let maxX = -Infinity
      let maxZ = -Infinity
      for (const room of rooms) {
        minX = Math.min(minX, room.x)
        minZ = Math.min(minZ, room.y)
        maxX = Math.max(maxX, room.x + room.length)
        maxZ = Math.max(maxZ, room.y + room.width)
        const floorGeo = new THREE.BoxGeometry(room.length, 0.12, room.width)
        const floorMat = new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 })
        const floor = new THREE.Mesh(floorGeo, floorMat)
        const deckHeight = Math.max(1, input.heightFt)
        floor.position.set(
          room.x + room.length / 2,
          input.projectType === "deck" ? deckHeight : 0.06,
          room.y + room.width / 2,
        )
        add(floorGeo, floorMat, floor)

        if (input.projectType !== "deck") {
          buildWalls(THREE, room, input, height, wallColor, add)
        }
        if (input.projectType === "roofing") {
          buildRoof(THREE, room, input.pitchRise || 6, roofColor, add)
        }
        if (input.projectType === "deck") {
          buildDeckFrame(THREE, room, Math.max(1, input.heightFt), add)
        }
        if (
          input.finishes.cabinet !== "none" &&
          (input.projectType === "kitchen" || input.projectType === "bathroom")
        ) {
          const run = Math.max(3, Math.min(room.length - 1, room.length * 0.65))
          const cabGeo = new THREE.BoxGeometry(run, 3, 2)
          const cabMat = new THREE.MeshStandardMaterial({ color: cabinetColor, roughness: 0.6 })
          const cab = new THREE.Mesh(cabGeo, cabMat)
          cab.position.set(room.x + 0.6 + run / 2, 1.5, room.y + room.width - 1.15)
          add(cabGeo, cabMat, cab)
          const topGeo = new THREE.BoxGeometry(run + 0.08, 0.12, 2.08)
          const topMat = new THREE.MeshStandardMaterial({
            color: input.finishes.counter === "dark" ? "#3e3a36" : input.finishes.counter === "butcher" ? "#b98355" : "#f4f1ea",
            roughness: 0.4,
          })
          const top = new THREE.Mesh(topGeo, topMat)
          top.position.set(cab.position.x, 3.06, cab.position.z)
          add(topGeo, topMat, top)
        }
      }

      scene.add(new THREE.HemisphereLight("#fff6ea", "#8d7a62", 1.15))
      const sun = new THREE.DirectionalLight("#fff4e2", 1.35)
      sun.position.set(maxX + 8, 18, minZ - 6)
      scene.add(sun)

      const center = new THREE.Vector3((minX + maxX) / 2, height * 0.35, (minZ + maxZ) / 2)
      const span = Math.max(maxX - minX, maxZ - minZ, 8)
      const camera = new THREE.PerspectiveCamera(38, element.clientWidth / Math.max(1, element.clientHeight), 0.1, 500)
      let theta = 0.75
      let phi = 1.05
      let distance = span * 1.55
      const render = () => {
        camera.position.set(
          center.x + distance * Math.sin(phi) * Math.sin(theta),
          center.y + distance * Math.cos(phi),
          center.z + distance * Math.sin(phi) * Math.cos(theta),
        )
        camera.lookAt(center)
        renderer.render(scene, camera)
      }
      render()

      let dragging = false
      let lastX = 0
      let lastY = 0
      const down = (event: PointerEvent) => {
        dragging = true
        lastX = event.clientX
        lastY = event.clientY
      }
      const move = (event: PointerEvent) => {
        if (!dragging) return
        theta -= (event.clientX - lastX) * 0.008
        phi = Math.min(1.35, Math.max(0.35, phi + (event.clientY - lastY) * 0.008))
        lastX = event.clientX
        lastY = event.clientY
        render()
      }
      const up = () => {
        dragging = false
      }
      const wheel = (event: WheelEvent) => {
        event.preventDefault()
        distance = Math.min(span * 4, Math.max(span * 0.7, distance + event.deltaY * 0.01))
        render()
      }
      renderer.domElement.addEventListener("pointerdown", down)
      window.addEventListener("pointermove", move)
      window.addEventListener("pointerup", up)
      renderer.domElement.addEventListener("wheel", wheel, { passive: false })
      const observer = new ResizeObserver(() => {
        if (!host.current) return
        renderer.setSize(host.current.clientWidth, host.current.clientHeight)
        camera.aspect = host.current.clientWidth / Math.max(1, host.current.clientHeight)
        camera.updateProjectionMatrix()
        render()
      })
      observer.observe(element)

      cleanup = () => {
        observer.disconnect()
        renderer.domElement.removeEventListener("pointerdown", down)
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
        renderer.domElement.removeEventListener("wheel", wheel)
        disposables.forEach((item) => item.dispose())
        renderer.dispose()
        renderer.domElement.remove()
      }
      } catch (error) {
        console.error(error)
        if (!cancelled) setFailed(true)
      }
    })()

    return () => {
      cancelled = true
      cleanup()
    }
  }, [input])

  if (failed) {
    return (
      <div>
        <IsoPreview input={input} />
        <p className="mt-2 text-xs text-muted-foreground">The interactive view needs WebGL. This isometric drawing uses the same dimensions and finishes.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#efe8dc]">
      <div ref={host} className="h-[420px] w-full" role="img" aria-label="Three-dimensional preview. Drag to orbit." />
      <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
        Drag to orbit. Wheel to zoom. Finishes are visual; the takeoff prices follow the tier and line items.
      </p>
    </div>
  )
}

type AddMesh = (
  geometry: { dispose: () => void },
  material: { dispose: () => void },
  mesh: Object3D,
) => void

function buildWalls(
  THREE: typeof import("three"),
  room: EstimateInput["sketch"]["rooms"][number],
  input: EstimateInput,
  height: number,
  color: string,
  add: AddMesh,
) {
  const thickness = 0.32
  for (const side of ["n", "e", "s", "w"] as const) {
    const segment = wallSegment(room, side)
    const openings = input.sketch.openings
      .filter((opening) => opening.roomId === room.id && opening.wall === side)
      .sort((a, b) => a.offsetFt - b.offsetFt)
    const cuts = [{ start: 0, end: 0 }, ...openings.map((opening) => ({ start: opening.offsetFt, end: opening.offsetFt + opening.widthFt, kind: opening.kind })), { start: segment.length, end: segment.length }]
    const spans: { from: number; to: number; kind?: "door" | "window" }[] = []
    let cursor = 0
    for (const opening of openings) {
      const from = Math.max(0, opening.offsetFt)
      const to = Math.min(segment.length, opening.offsetFt + opening.widthFt)
      if (from > cursor) spans.push({ from: cursor, to: from })
      if (to > from) spans.push({ from, to, kind: opening.kind })
      cursor = Math.max(cursor, to)
    }
    if (cursor < segment.length) spans.push({ from: cursor, to: segment.length })
    void cuts

    for (const span of spans) {
      const length = span.to - span.from
      if (length < 0.05) continue
      const mid = span.from + length / 2
      const place = (boxHeight: number, y: number) => {
        const horizontal = side === "n" || side === "s"
        const geometry = new THREE.BoxGeometry(horizontal ? length : thickness, boxHeight, horizontal ? thickness : length)
        const material = new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
        const mesh = new THREE.Mesh(geometry, material)
        const x = horizontal ? segment.x1 + mid : segment.x1
        const z = horizontal ? segment.y1 : segment.y1 + mid
        mesh.position.set(x, y, z)
        add(geometry, material, mesh)
      }
      if (!span.kind) {
        place(height, height / 2)
      } else if (span.kind === "door") {
        const header = Math.max(0.2, height - 6.67)
        place(header, height - header / 2)
      } else {
        place(3, 1.5)
        const header = Math.max(0.2, height - 7)
        place(header, height - header / 2)
        const glassGeo = new THREE.BoxGeometry(side === "n" || side === "s" ? length * 0.86 : 0.08, 3.4, side === "n" || side === "s" ? 0.08 : length * 0.86)
        const glassMat = new THREE.MeshStandardMaterial({ color: "#c9d7de", roughness: 0.15, transparent: true, opacity: 0.55 })
        const glass = new THREE.Mesh(glassGeo, glassMat)
        const x = side === "n" || side === "s" ? segment.x1 + mid : segment.x1
        const z = side === "n" || side === "s" ? segment.y1 : segment.y1 + mid
        glass.position.set(x, 4.7, z)
        add(glassGeo, glassMat, glass)
      }
    }
  }
}

function buildRoof(
  THREE: typeof import("three"),
  room: EstimateInput["sketch"]["rooms"][number],
  risePer12: number,
  color: string,
  add: AddMesh,
) {
  const rise = (room.width / 2) * (risePer12 / 12)
  const shape = new THREE.Shape()
  shape.moveTo(-room.width / 2, 0)
  shape.lineTo(room.width / 2, 0)
  shape.lineTo(0, rise)
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: room.length, bevelEnabled: false })
  geometry.rotateY(Math.PI / 2)
  geometry.translate(room.x, 8, room.y + room.width / 2)
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
  add(geometry, material, new THREE.Mesh(geometry, material))
}

function buildDeckFrame(
  THREE: typeof import("three"),
  room: EstimateInput["sketch"]["rooms"][number],
  height: number,
  add: AddMesh,
) {
  const posts: [number, number][] = [
    [room.x + 0.4, room.y + 0.4],
    [room.x + room.length - 0.4, room.y + 0.4],
    [room.x + 0.4, room.y + room.width - 0.4],
    [room.x + room.length - 0.4, room.y + room.width - 0.4],
  ]
  for (const [x, z] of posts) {
    const geometry = new THREE.BoxGeometry(0.35, height, 0.35)
    const material = new THREE.MeshStandardMaterial({ color: "#8d6a45", roughness: 0.8 })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, height / 2, z)
    add(geometry, material, mesh)
  }
  const railGeo = new THREE.BoxGeometry(room.length, 0.12, 0.12)
  const railMat = new THREE.MeshStandardMaterial({ color: "#d7d2c8" })
  const rail = new THREE.Mesh(railGeo, railMat)
  rail.position.set(room.x + room.length / 2, Math.max(0.4, height) + 3, room.y + 0.3)
  add(railGeo, railMat, rail)
}
