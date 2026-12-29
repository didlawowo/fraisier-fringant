import * as THREE from "three"
import { dimensions, reshape } from "@/domain/cutting/contour-setup"
import { planContour } from "@/domain/cutting/contour"
import type { ContourPlan } from "@/domain/cutting/contour"
import type { ContourSource } from "@/domain/cutting/source"
import type { Plate } from "@/domain/plate/plate"
import { disposeObjects } from "@/lib/three-assets"

export type ContourViewInput = {
  plate: Plate
  source: ContourSource
  diameter: number | null
  commit: (source: ContourSource) => boolean
}

// The final finishing lap already contains the compensated arcs and exact tab transitions.
function finishingLap(plan: ContourPlan, radius: number) {
  const group = new THREE.Group()
  const cut = new THREE.MeshBasicMaterial({
    color: 0x168cff,
    side: THREE.DoubleSide,
  })
  const tab = new THREE.MeshBasicMaterial({
    color: 0xff8700,
    side: THREE.DoubleSide,
  })
  let remaining = plan.perimeter
  for (let i = plan.moves.length - 1; i >= 0 && remaining > 1e-6; i--) {
    const move = plan.moves[i]
    const [x, y, z] = move.from
    const [u, v, w] = move.to
    const length = Math.hypot(u - x, v - y)
    if (!length) continue
    const material = z > plan.reachedZ && w === z ? tab : cut
    if (move.kind === "arc") {
      const [a, b] = move.center
      const r = Math.hypot(x - a, y - b)
      const angle = Math.atan2(y - b, x - a)
      const sweep = 2 * Math.asin(Math.min(1, length / (2 * r)))
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(
          Math.max(0, r - radius),
          r + radius,
          48,
          1,
          move.clockwise ? angle - sweep : angle,
          sweep
        ),
        material
      )
      arc.position.set(a, b, 0)
      group.add(arc)
      remaining -= sweep * r
    } else {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(length, 2 * radius),
        material
      )
      line.rotation.z = Math.atan2(v - y, u - x)
      line.position.set((x + u) / 2, (y + v) / 2, 0)
      group.add(line)
      remaining -= length
    }
  }
  return group
}

type Drag = {
  pointer: number
  start: THREE.Vector3
  resize: boolean
  preview: ContourSource
}

export class ContourView {
  private group = new THREE.Group()
  private drag: Drag | null = null
  private input: ContourViewInput | null = null
  constructor(
    private scene: THREE.Scene,
    private invalidate: () => void
  ) {}
  get dragging() {
    return this.drag !== null
  }
  get active() {
    return !!this.input
  }
  set(input: ContourViewInput | null, offset: number) {
    this.drag = null
    this.input = input
    this.group.removeFromParent()
    disposeObjects(this.group)
    this.group.clear()
    const stock = input?.plate.setup.stock
    if (!input || !stock) return
    const {
      stockAnchor: [x, y, z],
      stockTurn,
    } = input.plate.setup
    const centre = new THREE.Vector3(stock.width / 2, stock.depth / 2, 0)
    this.group.rotation.z = ((stockTurn ?? 0) * Math.PI) / 180
    this.group.position
      .set(x + offset, y, z + stock.height + 0.12)
      .add(centre)
      .sub(centre.applyQuaternion(this.group.quaternion))
    this.scene.add(this.group)
    this.draw(input.source)
  }
  private draw(source: ContourSource) {
    const stock = this.input?.plate.setup.stock
    if (!stock) return
    disposeObjects(this.group)
    this.group.clear()
    const { x, y, width, height } = dimensions(source.shape)
    const circle = source.shape.kind === "circle"
    const body = new THREE.Mesh(
      circle
        ? new THREE.CircleGeometry(width / 2, 96)
        : new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        color: 0x168cff,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    )
    body.position.set(x, y, 0)
    const handle = new THREE.Mesh(
      new THREE.CircleGeometry(this.handleSize(source), 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    )
    handle.position.set(x + width / 2, circle ? y : y + height / 2, 0.12)
    this.group.add(body, handle)
    const diameter = this.input?.diameter
    if (diameter) {
      const plan = planContour({
        ...source,
        toolDiameter: diameter,
        thickness: stock.height,
        topZ: 0,
        safeZ: source.safeHeight,
      })
      if (plan.ok) this.group.add(finishingLap(plan.value, diameter / 2))
    }
    this.invalidate()
  }
  private handleSize(source: ContourSource) {
    const { width, height } = dimensions(source.shape)
    return Math.min(2, Math.min(width, height) / 6)
  }
  private point(ray: THREE.Ray) {
    this.group.updateMatrixWorld()
    return ray
      .clone()
      .applyMatrix4(this.group.matrixWorld.clone().invert())
      .intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 0, 1)),
        new THREE.Vector3()
      )
  }
  down(event: PointerEvent, ray: THREE.Ray) {
    if (
      !this.input?.plate.setup.stock ||
      event.button !== 0 ||
      event.ctrlKey ||
      this.drag
    )
      return false
    const start = this.point(ray)
    if (!start) return false
    const { source } = this.input
    const { x, y, width, height } = dimensions(source.shape)
    const dx = start.x - x,
      dy = start.y - y
    const circle = source.shape.kind === "circle"
    const resize =
      Math.hypot(dx - width / 2, dy - (circle ? 0 : height / 2)) <=
      this.handleSize(source) * 1.5
    // The cutter's path is part of the shape: beside it, a press would move the stock.
    const path = this.input.diameter ?? 0
    const inside = circle
      ? Math.hypot(dx, dy) <= width / 2 + path
      : Math.abs(dx) <= width / 2 + path && Math.abs(dy) <= height / 2 + path
    if (!inside && !resize) return false
    this.drag = { pointer: event.pointerId, start, resize, preview: source }
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    event.stopImmediatePropagation()
    return true
  }
  move(event: PointerEvent, ray: THREE.Ray) {
    if (!this.input || this.drag?.pointer !== event.pointerId) return false
    const point = this.point(ray)
    if (!point) return true
    const { source } = this.input
    const { start, resize } = this.drag
    const { x, y, width, height } = dimensions(source.shape)
    const dx = point.x - start.x,
      dy = point.y - start.y
    const patch = resize
      ? {
          width: Math.max(0.01, width + 2 * dx),
          height: Math.max(0.01, height + 2 * dy),
        }
      : { x: x + dx, y: y + dy }
    this.drag.preview = { ...source, shape: reshape(source.shape, patch) }
    this.draw(this.drag.preview)
    return true
  }
  end(event?: PointerEvent) {
    if (
      !this.input ||
      !this.drag ||
      (event && this.drag.pointer !== event.pointerId)
    )
      return false
    const { preview } = this.drag
    this.drag = null
    if (!event || preview === this.input.source || !this.input.commit(preview))
      this.draw(this.input.source)
    return true
  }
}
