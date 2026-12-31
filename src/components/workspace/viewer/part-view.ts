import * as THREE from "three"
import type { PartSource } from "@/domain/cutting/part/source"
import { contourFrame } from "@/domain/cutting/contour-frame"
import type { Vec2 } from "@/domain/geometry/frame"
import type { Plate } from "@/domain/plate/plate"
import { disposeObjects } from "@/lib/three-assets"
import {
  draggedPart,
  onStock,
  partDrawing,
  partGrab,
  samePose,
} from "./part-layout"
import type { PartArea, PartDrawing, PartGrab } from "./part-layout"
import type { ArrangeLabel } from "./setup-arranger"

export type PartViewInput = {
  readonly plate: Plate
  readonly source: PartSource
  readonly diameter: number | null
  /** Why the part cannot be cut there, as it is shown; null where it can. */
  readonly obstruction: (source: PartSource) => string | null
  readonly commit: (source: PartSource) => boolean
}

const CLEAR = 0x168cff
const BLOCKED = 0xe11d2e
/** Above the stock, so that its top never shows through. */
const LIFT = 0.12
/** Over the translucent stock, under the toolpath; the handle over both. */
const PART_ORDER = 2
const HANDLE_ORDER = 5
/** How long the pointer rests before the part is checked where it is, ms. */
const CHECK_PAUSE = 60

function shapeOf({ outline, holes }: PartArea) {
  const points = (ring: readonly Vec2[]) =>
    ring.map(([x, y]) => new THREE.Vector2(x, y))
  const shape = new THREE.Shape(points(outline))
  shape.holes = holes.map((hole) => new THREE.Path(points(hole)))
  return shape
}

type Drag = {
  pointer: number
  grab: PartGrab
  start: Vec2
  preview: PartSource
}

/** The selected part drawn on its stock, dragged by its body and turned by its handle. */
export class PartView {
  /** The stock's frame: its minimum corner, turned with it. */
  private readonly stock = new THREE.Group()
  private readonly part = new THREE.Group()
  private materials: { material: THREE.MeshBasicMaterial; shade: number }[] = []
  private drawing: PartDrawing | null = null
  private input: PartViewInput | null = null
  private drag: Drag | null = null
  /** Why the part cannot be cut where it was last checked. */
  private reason: string | null = null
  private check: ReturnType<typeof setTimeout> | undefined

  constructor(
    private readonly scene: THREE.Scene,
    private readonly invalidate: () => void,
    private readonly label: (label: ArrangeLabel | null) => void
  ) {
    this.stock.add(this.part)
  }

  get dragging() {
    return this.drag !== null
  }
  get active() {
    return this.input !== null
  }

  set(input: PartViewInput | null, offset: number) {
    const shown = this.input !== null
    clearTimeout(this.check)
    this.drag = null
    this.input = input
    this.stock.removeFromParent()
    disposeObjects(this.part)
    this.part.clear()
    this.materials = []
    this.drawing = null
    const stock = input?.plate.setup.stock
    if (!input || !stock) {
      if (shown) this.label(null)
      return
    }
    const { stockAnchor, stockTurn = 0 } = input.plate.setup
    const [middleX, middleY] = [stock.width / 2, stock.depth / 2]
    const angle = (stockTurn * Math.PI) / 180
    this.stock.rotation.z = angle
    this.stock.position.set(
      stockAnchor[0] +
        offset +
        middleX -
        middleX * Math.cos(angle) +
        middleY * Math.sin(angle),
      stockAnchor[1] +
        middleY -
        middleX * Math.sin(angle) -
        middleY * Math.cos(angle),
      stockAnchor[2] + stock.height + LIFT
    )
    this.build(partDrawing(input.source.shape, input.diameter))
    this.scene.add(this.stock)
    this.place(input.source)
  }

  private build(drawing: PartDrawing) {
    this.drawing = drawing
    const add = (
      areas: readonly PartArea[],
      shade: number,
      opacity: number,
      height: number
    ) => {
      if (!areas.length) return
      const material = new THREE.MeshBasicMaterial({
        // As the stock is, or it would be drawn over them.
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
      this.materials.push({ material, shade })
      const mesh = new THREE.Mesh(
        new THREE.ShapeGeometry(areas.map(shapeOf)),
        material
      )
      mesh.position.z = height
      mesh.renderOrder = PART_ORDER
      this.part.add(mesh)
    }
    // Deeper levels are darker, so the relief shows from above.
    for (const { areas, sunk } of drawing.levels)
      add(areas, 0.55 * sunk, 0.45, 0)
    add(drawing.path, 0, 0.9, 0.02)
    const [x, y] = drawing.handle
    const inner = drawing.handleRadius
    const edge = y - inner
    const from = this.input ? this.input.source.shape.depth / 2 : 0
    add(
      [
        {
          outline: [
            [x - 0.3, from],
            [x + 0.3, from],
            [x + 0.3, edge],
            [x - 0.3, edge],
          ],
          holes: [],
        },
      ],
      0,
      1,
      0.03
    )
    const handle = new THREE.Mesh(
      new THREE.CircleGeometry(inner, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        side: THREE.DoubleSide,
      })
    )
    handle.position.set(x, y, 0.04)
    const rim = new THREE.MeshBasicMaterial({
      transparent: true,
      side: THREE.DoubleSide,
    })
    this.materials.push({ material: rim, shade: 0 })
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(inner * 0.8, inner * 1.1, 32),
      rim
    )
    ring.position.set(x, y, 0.05)
    handle.renderOrder = HANDLE_ORDER
    ring.renderOrder = HANDLE_ORDER
    this.part.add(handle, ring)
  }

  /** Shows the part where it is put, and whether it can be cut there. */
  private place(source: PartSource) {
    clearTimeout(this.check)
    if (!this.input) return
    this.reason = this.input.obstruction(source)
    this.draw(source)
  }

  private draw(source: PartSource) {
    const { input, reason } = this
    const stock = input?.plate.setup.stock
    if (!input || !stock) return
    this.part.position.set(source.position[0], source.position[1], 0)
    this.part.rotation.z = (source.rotation * Math.PI) / 180
    for (const { material, shade } of this.materials)
      material.color
        .set(reason === null ? CLEAR : BLOCKED)
        .multiplyScalar(1 - shade)
    const [x, y] = onStock(source, [source.shape.width / 2, 0])
    const frame = contourFrame({ ...input.plate.setup, stock })
    this.label(
      reason === null
        ? null
        : {
            plateId: input.plate.id,
            position: frame.pointOnBed([x, y, frame.topZ]),
            text: reason,
          }
    )
    this.invalidate()
  }

  private point(ray: THREE.Ray): Vec2 | null {
    this.stock.updateMatrixWorld()
    const at = ray
      .clone()
      .applyMatrix4(this.stock.matrixWorld.clone().invert())
      .intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 0, 1)),
        new THREE.Vector3()
      )
    return at && [at.x, at.y]
  }

  down(event: PointerEvent, ray: THREE.Ray) {
    const { input, drawing } = this
    if (!input || !drawing || this.drag) return false
    if (event.button !== 0 || event.ctrlKey) return false
    const start = this.point(ray)
    const grab = start && partGrab(input.source, drawing, start)
    if (!start || !grab) return false
    this.drag = {
      pointer: event.pointerId,
      grab,
      start,
      preview: input.source,
    }
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    event.stopImmediatePropagation()
    return true
  }

  move(event: PointerEvent, ray: THREE.Ray) {
    const { input, drag } = this
    if (!input || drag?.pointer !== event.pointerId) return false
    const point = this.point(ray)
    if (!point) return true
    drag.preview = draggedPart(input.source, drag.grab, drag.start, point)
    // Checking takes longer than a frame: the part follows the pointer, and is checked at a pause.
    const { preview } = drag
    this.draw(preview)
    clearTimeout(this.check)
    this.check = setTimeout(() => this.place(preview), CHECK_PAUSE)
    return true
  }

  /** Releases the part where it is, as one change; without an event, puts it back. */
  end(event?: PointerEvent) {
    const { input, drag } = this
    if (!input || !drag || (event && drag.pointer !== event.pointerId))
      return false
    clearTimeout(this.check)
    this.drag = null
    if (
      !event ||
      samePose(drag.preview, input.source) ||
      !input.commit(drag.preview)
    )
      this.place(input.source)
    return true
  }
}
