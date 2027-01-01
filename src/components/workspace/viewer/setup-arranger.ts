import type { ContourViewInput } from "./contour-view"
import type { PartViewInput } from "./part-view"
import * as THREE from "three"
import type { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  alignment,
  moveAxesMask,
  sameSetupItem,
} from "@/domain/plate/setup-items"
import type {
  MoveAxes,
  SetupItemRef,
  SetupPoint,
} from "@/domain/plate/setup-items"
import { isBedKind } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { restOnStop, stockStops } from "@/domain/plate/stock-stops"
import { stockCorners } from "@/domain/plate/stock-turn"
import type { Point3 } from "@/domain/nc/gcode"
import type { Vec2 } from "@/domain/geometry/frame"
import { sameEdge } from "@/domain/plate/item-edges"
import type { ItemEdge, ItemEdgeRef } from "@/domain/plate/item-edges"
import type { PickTarget } from "@/domain/plate/pick-targets"
import {
  PATH_DISPLAY_LIFT,
  WORK_AXIS_LENGTH,
  plateItemEdges,
} from "../bed-viewer-layout"
import type { EdgeHighlight } from "./edge-highlights"
import type { PlateView } from "./plate-view"
import type { Marker, MarkerStyle } from "./setup-markers"
import {
  cutoutAt as cutoutAtPoint,
  cutoutHandlePositions,
  cutoutOutlinePositions,
  nearestCutoutHandle,
  stockLocalPoint,
} from "./cutout-interaction"
import type { CutoutDrag, CutoutSelection } from "./cutout-interaction"
import type { StockCutout } from "@/domain/stock/stock"
import type { CutoutHandle } from "@/domain/stock/cutout-handles"
import { dragCutoutHandle, moveCutout } from "@/domain/stock/cutout-handles"
import { clampDelta, clampHandle, clampTurned } from "./clamp-interaction"
import type { ClampHandle, ClampTurn } from "./clamp-interaction"
import { shownNumber, shownText } from "@/i18n/renderer"
import { canAddOnHole, holeAt as holeAtPoint } from "./hole-interaction"

/** Pointer travel in CSS pixels that still counts as a click. */
export const CLICK_TOLERANCE = 5
/** How near the pointer must be to a point to pick it, in CSS pixels. */
const PICK_RADIUS = 9
/** What a stock resting against a screw is said to have snapped to. */
const SCREW_SHANK = "A screw's shank"

/** How near the pointer must be to a clamp's turn handle to take it, in CSS pixels. */
const HANDLE_RADIUS = 14
/**
 * How near a moving point must come to another point to snap to it, and a picked point to a
 * target, in CSS pixels.
 */
const SNAP_RADIUS = 10
/** How near an edge, in CSS pixels, the pointer picks it. */
const EDGE_RADIUS = 10
/** How near the pointer must be to the work origin's axes to pick the design. */
const DESIGN_RADIUS = 8
/** How near a toolpath part's cuts, in CSS pixels, the pointer picks it. */
const PART_RADIUS = 6

/** How far a point (in X and Y) lies from the nearest of cuts given as four numbers each. */
function nearestCut(cuts: Float32Array, x: number, y: number) {
  let nearest = Infinity
  for (let index = 0; index + 3 < cuts.length; index += 4) {
    const ax = cuts[index]
    const ay = cuts[index + 1]
    const dx = cuts[index + 2] - ax
    const dy = cuts[index + 3] - ay
    const length = dx * dx + dy * dy
    const along = length
      ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / length))
      : 0
    nearest = Math.min(
      nearest,
      Math.hypot(x - (ax + along * dx), y - (ay + along * dy))
    )
  }
  return nearest
}
/** Free moves step by a tenth of a millimetre. */
const STEP = 0.1
const ZERO: Point3 = [0, 0, 0]
const AXES = [
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, 0, 1),
] as const

export type ArrangeSelection = {
  readonly plateId: string
  readonly item: SetupItemRef
}

/**
 * Picking for an operation on one plate: a point to start it at, or edges for it to trace. While
 * it lasts, clicks pick instead of selecting, and nothing moves.
 */
export type ArrangePicking =
  | {
      readonly kind: "point"
      readonly plateId: string
      /** What a picked point snaps to, marked while it is picked. */
      readonly targets: readonly PickTarget[]
    }
  | {
      readonly kind: "edges"
      readonly plateId: string
      /** The edges chosen so far, drawn while edges are picked. */
      readonly edges: readonly ItemEdgeRef[]
    }
  | {
      readonly kind: "parts"
      readonly plateId: string
      /** The parts of the operation's toolpath a click suppresses or runs again. */
      readonly parts: readonly PickablePart[]
    }

/** A part of a toolpath as picking finds it: where it cuts, flat at the height it is drawn. */
export type PickablePart = {
  readonly operationId: string
  readonly index: number
  /** What hovering it says. */
  readonly label: string
  /** The corners of where it cuts, in bed coordinates, with the same Z. */
  readonly min: Point3
  readonly max: Point3
  /** Its cuts' ends in X and Y, four numbers per cut, from `origin`. */
  readonly cuts: Float32Array
  /** Its program's zero in bed X and Y: the plate's work origin. */
  readonly origin: readonly [number, number]
}

/** A point picked on a plate: a target it snapped to, or else where the pointer met a surface. */
export type PickedPoint = {
  /** In bed coordinates. */
  readonly position: Point3
  readonly target: PickTarget | null
}

/** The arrangement the host shows; its owner sets it on every change. */
export type ArrangeView = {
  readonly contour?: ContourViewInput | null
  /** The selected part cut from a model, dragged and turned on its stock. */
  readonly part?: PartViewInput | null
  readonly selection: ArrangeSelection | null
  /** Drags and point picks move the selected item; only set when it can move. */
  readonly moving: boolean
  readonly axes: MoveAxes
  readonly snap: boolean
  /** Plates whose stock is locked against manual moves. */
  readonly lockedStocks?: readonly string[]
  /** Fixtures hidden in the viewer, by plate, which cannot serve as screw stops. */
  readonly hiddenFixtures?: Readonly<Record<string, readonly string[]>>
  /** The bed holes and free holes a clamp can slide between. */
  readonly clampHoles?: (
    plateId: string,
    fixtureId: string
  ) => { holes: readonly Vec2[]; free: readonly Vec2[] } | null
  /** Free bed holes where a screw or clamp can be added. */
  readonly screwHoles?: readonly {
    plateId: string
    holes: readonly Vec2[]
  }[]
  readonly picking: ArrangePicking | null
  /** The cutout selected in the viewer and the Prepare panel. */
  readonly cutout?: CutoutSelection | null
  /** The paths of a plate's toolpaths a click selects, outside picking; null for none. */
  readonly paths: {
    readonly plateId: string
    readonly parts: readonly PickablePart[]
  } | null
}

/** The point picked on the moving item, which the next other point it is aligned to. */
export type ArrangePick = {
  readonly from: SetupPoint | null
  /** Set when a point of something else was clicked before one of the item's own. */
  readonly notice: "pick-own-point" | null
}

/** A drag in progress: how far the item has moved, and what it snapped to. */
export type ArrangeDrag = {
  readonly delta: Point3
  readonly snappedTo: string | null
  /** The angle about Z, in degrees, of a clamp being turned by its handle. */
  readonly angle?: number
}

export type ArrangeMenuRequest = {
  /** Where the menu opens, in client coordinates. */
  readonly x: number
  readonly y: number
  /** A picked point of the moving item and the point right-clicked: an alignment on offer. */
  readonly alignment: {
    readonly from: SetupPoint
    readonly to: SetupPoint
  } | null
}

export type ArrangeHoleRequest = {
  readonly plateId: string
  readonly hole: Vec2
  /** Pointer position in client coordinates, where the menu opens. */
  readonly x: number
  readonly y: number
}

export type ArrangeEvents = {
  /** An item was clicked; `item` null when a plate was clicked beside its items, or nothing. */
  select: (plateId: string | null, item: SetupItemRef | null) => void
  /** A cutout was clicked. */
  selectCutout: (selection: CutoutSelection) => void
  /** Where a dragged cutout is, while it is; null once released or dropped. */
  cutoutDrag: (drag: CutoutDrag | null) => void
  /** Commits one dragged cutout; false when the workspace refuses it. */
  changeCutout: (plateId: string, index: number, cut: StockCutout) => boolean
  /** Moves an item; false when the move was refused. */
  move: (plateId: string, item: SetupItemRef, delta: Point3) => boolean
  /** Turns a clamp about its screw; false when the turn was refused. */
  turn: (plateId: string, fixtureId: string, placed: ClampTurn) => boolean
  menu: (request: ArrangeMenuRequest) => void
  /** A free hole was clicked; the owner offers what can be added there. */
  hole: (request: ArrangeHoleRequest) => void
  pick: (pick: ArrangePick) => void
  drag: (drag: ArrangeDrag | null) => void
  /** A point was clicked while picking a point. */
  pickPoint: (plateId: string, pick: PickedPoint) => void
  /** An edge was clicked while picking edges. */
  pickEdge: (plateId: string, edge: ItemEdgeRef) => void
  /** A part of a toolpath was clicked while picking parts (its `PickablePart.index`). */
  pickPart: (plateId: string, index: number) => void
  /** A path of a toolpath was clicked, to select it alone. */
  selectPart: (plateId: string, operationId: string, index: number) => void
}

/** Text the host shows beside a point of a plate's bed (in bed coordinates). */
export type ArrangeLabel = {
  readonly plateId: string
  readonly position: Point3
  readonly text: string
}

/** What the arranger uses of the scene. */
export type ArrangeHost = {
  readonly canvas: HTMLCanvasElement
  readonly camera: THREE.Camera
  readonly controls: OrbitControls
  readonly raycaster: THREE.Raycaster
  /** Casts the picking ray through the pointer. */
  aim: (event: MouseEvent) => void
  invalidate: () => void
  view: (plateId: string) => PlateView | undefined
  views: () => Iterable<[string, PlateView]>
  /** How far a plate is drawn along X from its bed coordinates. */
  offset: (plateId: string) => number
  /** The plate whose area is under the pointer. */
  plateAt: (event: MouseEvent) => string | null
  /** Shows a label beside a point, or hides it (null). */
  label: (label: ArrangeLabel | null) => void
}

type ItemUnderPointer = {
  readonly plateId: string
  readonly item: SetupItemRef
  /** Where the item was hit, in world coordinates. */
  readonly grab: THREE.Vector3
}

type Drag = {
  readonly pointerId: number
  readonly plateId: string
  readonly item: SetupItemRef
  readonly grab: THREE.Vector3
  readonly axes: MoveAxes
  /** A direct drag, which always stays in X and Y. */
  readonly direct: boolean
  readonly own: readonly SetupPoint[]
  readonly targets: readonly SetupPoint[]
  readonly x: number
  readonly y: number
  delta: Point3
  snapped: { own: SetupPoint; target: SetupPoint } | null
  moved: boolean
}

type CutoutGrab = {
  readonly selection: CutoutSelection
  /** Null takes the whole cutout, from `point` in bed coordinates. */
  readonly handle: CutoutHandle | null
  readonly point: { x: number; y: number } | null
}

type CutoutDragState = {
  readonly pointerId: number
  readonly selection: CutoutSelection
  /** Null moves the whole cutout; otherwise one of its eight handles is pulled. */
  readonly handle: CutoutHandle | null
  readonly original: StockCutout
  /** Where the whole cutout was taken, in the stock's unturned coordinates. */
  readonly start: { x: number; y: number } | null
  readonly x: number
  readonly y: number
  moved: boolean
  cut: StockCutout
}

/** The selected clamp, with the handle that turns it. */
type HeldClamp = {
  readonly plateId: string
  readonly instance: FixtureInstance
  readonly handle: ClampHandle
}

type TurnDrag = HeldClamp & {
  readonly pointerId: number
  readonly x: number
  readonly y: number
  moved: boolean
  placed: ClampTurn
}

type Press = {
  readonly pointerId: number
  readonly point: SetupPoint
  /** Where the selected item is under the pressed point, when that is another item's. */
  readonly grab: THREE.Vector3 | null
  readonly x: number
  readonly y: number
}

/** A point near the pointer, as the pick weighs it. */
type PointPick = {
  readonly point: SetupPoint
  readonly distance: number
  readonly own: boolean
  readonly depth: number
}

/**
 * The nearer point wins. Within a pixel the moving item's own point does (a dowel pin's centre
 * is on the hole it stands in), then the one nearer to the eye.
 */
function betterPick(candidate: PointPick, best: PointPick | null) {
  if (!best) return true
  if (Math.abs(candidate.distance - best.distance) > 1)
    return candidate.distance < best.distance
  if (candidate.own !== best.own) return candidate.own
  return candidate.depth < best.depth
}

const plus = (point: Point3, delta: Point3): Point3 => [
  point[0] + delta[0],
  point[1] + delta[1],
  point[2] + delta[2],
]

const isZero = (delta: Point3) => delta.every((value) => Math.abs(value) < 1e-9)

const toStep = (value: number) =>
  Number((Math.round(value / STEP) * STEP).toFixed(3)) + 0

const sameSelection = (
  a: ArrangeSelection | null,
  b: ArrangeSelection | null
) =>
  a === b ||
  (!!a && !!b && a.plateId === b.plateId && sameSetupItem(a.item, b.item))

const sameCutout = (
  a: CutoutSelection | null | undefined,
  b: CutoutSelection | null | undefined
) => a === b || (!!a && !!b && a.plateId === b.plateId && a.index === b.index)

const millimetres = (value: number) => Number(value.toFixed(3))

const pointTitle = ({ label, position: [x, y, z] }: SetupPoint) =>
  `${shownText(label)} · X ${shownNumber(x)}, Y ${shownNumber(y)}, Z ${shownNumber(z)} mm`

/** A picked point's bed X and Y, under the target it snapped to. */
function pickedText({ position: [x, y], target }: PickedPoint) {
  const at = `X ${shownNumber(x)}, Y ${shownNumber(y)} mm`
  return target ? `${shownText(target.label)}\n${at}` : at
}

function distanceToSegment(
  point: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number }
) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy
  const t =
    length > 0
      ? Math.max(
          0,
          Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length)
        )
      : 0
  return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy))
}

/** The point of a line (through `point`, along `direction`) nearest a ray; null when parallel. */
function nearestOnLine(
  ray: THREE.Ray,
  point: THREE.Vector3,
  direction: THREE.Vector3
) {
  const along = ray.direction.dot(direction)
  const denominator = 1 - along * along
  if (Math.abs(denominator) < 1e-6) return null
  const offset = new THREE.Vector3().subVectors(ray.origin, point)
  const t =
    (direction.dot(offset) - along * ray.direction.dot(offset)) / denominator
  return point.clone().addScaledVector(direction, t)
}

/** Keys typed into a field, a menu, a dialog or a drawer over the page are theirs, not the viewer's. */
export function keyForViewer(event: KeyboardEvent) {
  const target = event.target
  // Another part of the window took it, such as a drawer it closed.
  if (event.defaultPrevented) return false
  if (!(target instanceof HTMLElement)) return true
  // A drawer's button that goes away or is disabled leaves the keys to the page.
  if (target === document.body)
    return !document.querySelector("[data-over-page][data-in-use]")
  if (target.isContentEditable) return false
  if (target.closest("input, textarea, select, [role=textbox]")) return false
  return !target.closest(
    "[role=menu], [role=dialog], [role=alertdialog], [role=listbox], [data-over-page]"
  )
}

/**
 * Selecting and moving setup items in the bed viewer. A click selects what is under the
 * pointer. In move mode the selected item follows drags (along the chosen axes, snapping its
 * points to other points), and clicking one of its points and then another point moves it so
 * the two meet.
 */
export class SetupArranger {
  private readonly host: ArrangeHost
  private readonly events: ArrangeEvents
  private state: ArrangeView = {
    selection: null,
    moving: false,
    axes: "xy",
    snap: true,
    lockedStocks: [],
    hiddenFixtures: {},
    picking: null,
    paths: null,
    cutout: null,
  }
  private from: SetupPoint | null = null
  private hover: SetupPoint | null = null
  /** What a click would pick while a point is picked. */
  private hoverPick: PickedPoint | null = null
  /** The edge under the pointer while edges are picked. */
  private hoverEdge: ItemEdge | null = null
  /** The part under the pointer while parts are picked. */
  private hoverPart: PickablePart | null = null
  /** Whether the pointer cursor currently comes from a free-hole hover. */
  private holeHover = false
  private readonly partPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1))
  private readonly partHit = new THREE.Vector3()
  private drag: Drag | null = null
  private cutoutDrag: CutoutDragState | null = null
  private turnDrag: TurnDrag | null = null
  private press: Press | null = null
  /** A committed move, drawn until a new version of its plate (which carries it) arrives. */
  private pending: {
    plateId: string
    plate: PlateView["plate"] | undefined
    delta: Point3
  } | null = null
  private hoverFrame = 0
  private hoverEvent: PointerEvent | null = null
  /** Whether the owner last heard of no picked point and no notice. */
  private pickEmpty = true
  private readonly projected = new THREE.Vector3()

  constructor(host: ArrangeHost, events: ArrangeEvents) {
    this.host = host
    this.events = events
  }

  set(state: ArrangeView) {
    const selectionChanged = !sameSelection(
      this.state.selection,
      state.selection
    )
    const pickingChanged =
      this.state.picking?.kind !== state.picking?.kind ||
      this.state.picking?.plateId !== state.picking?.plateId
    const cutoutChanged = !sameCutout(this.state.cutout, state.cutout)
    this.state = state
    const holeHoverDisabled =
      state.picking || state.moving || state.cutout || !state.screwHoles?.length
    if (holeHoverDisabled && this.holeHover) {
      this.holeHover = false
      this.host.canvas.style.cursor = state.picking ? "crosshair" : ""
    }
    const lockedDrag =
      this.drag?.direct && state.lockedStocks?.includes(this.drag.plateId)
    if (
      cutoutChanged &&
      this.cutoutDrag &&
      !sameCutout(this.cutoutDrag.selection, state.cutout)
    )
      this.cancelCutoutDrag()
    if (
      state.picking ||
      lockedDrag ||
      (!this.drag?.direct && (selectionChanged || !state.moving))
    ) {
      this.cancelDrag()
      this.cancelTurn()
      this.cancelPress()
      this.from = null
      this.reportPick({ from: null, notice: null })
    }
    // Picking keeps what is under the pointer while its choices change.
    if ((!state.moving && !state.picking) || pickingChanged) {
      this.hover = null
      this.hoverEdge = null
      this.hoverPick = null
      this.hoverPart = null
      this.host.label(null)
      this.host.canvas.style.cursor = state.picking ? "crosshair" : ""
      this.host.canvas.removeAttribute("title")
    }
    this.refresh()
  }

  /** Plates changed: outlines and points follow, and a move that arrived is no longer pending. */
  platesChanged() {
    const { pending } = this
    if (pending && this.host.view(pending.plateId)?.plate !== pending.plate)
      this.pending = null
    const from = this.from
    const selection = this.state.selection
    if (from && selection) {
      const current = this.host
        .view(selection.plateId)
        ?.setupPoints()
        .find((point) => point.key === from.key)
      if (
        !current ||
        current.position.some((value, axis) => value !== from.position[axis])
      )
        this.setFrom(null)
    }
    this.refresh()
  }

  pointerDown(event: PointerEvent) {
    const { selection, moving, picking } = this.state
    if (
      picking ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return
    // Only the selected cutout is pulled: a press on another one still turns the view.
    const grabbed = this.cutoutGrabAt(event)
    if (grabbed) {
      this.startCutoutDrag(grabbed, event)
      return
    }
    const held = this.clampHandleAt(event)
    if (held) {
      this.turnDrag = {
        ...held,
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
        placed: held.instance,
      }
      this.hold(event.pointerId)
      this.host.canvas.style.cursor = "grabbing"
      return
    }
    if (moving && selection) {
      const point = this.pointAt(event)
      if (point) {
        this.press = {
          pointerId: event.pointerId,
          point,
          grab: this.isOwn(point) ? null : this.grabAt(event),
          x: event.clientX,
          y: event.clientY,
        }
        this.hold(event.pointerId)
        return
      }
      const grab = this.grabAt(event)
      if (grab) {
        this.startDrag(selection, event.pointerId, event, grab)
        return
      }
    }
    // Move mode moves the selected item only.
    if (moving) return
    // A free stock or clamp can be grabbed directly, without first selecting it or entering move mode.
    const hit = this.itemAt(event)
    if (!hit) return
    const view = this.host.view(hit.plateId)
    const item = hit.item
    const fixture =
      item.kind === "fixture"
        ? view?.plate.fixtures?.find(({ id }) => id === item.id)
        : undefined
    const stock =
      item.kind === "stock" &&
      !this.state.lockedStocks?.includes(hit.plateId) &&
      !!view?.plate.stock
    const clamp = fixture?.definition.kind === "clamp" && !fixture.locked
    if (!stock && !clamp) return
    const direct = { plateId: hit.plateId, item }
    this.startDrag(direct, event.pointerId, event, hit.grab, true)
  }

  /** The selected clamp's turn handle, while nothing else is picked; null without one. */
  private heldClamp(): HeldClamp | null {
    const { selection, picking, cutout } = this.state
    if (picking || cutout || selection?.item.kind !== "fixture") return null
    const { plateId, item } = selection
    const instance = this.host
      .view(plateId)
      ?.plate.fixtures?.find(({ id }) => id === item.id)
    const holes = this.state.clampHoles?.(plateId, item.id)?.holes
    if (!instance || !holes) return null
    if (this.state.hiddenFixtures?.[plateId]?.includes(item.id)) return null
    const handle = clampHandle(instance, holes)
    return handle && { plateId, instance, handle }
  }

  private clampHandleAt(event: MouseEvent): HeldClamp | null {
    const held = this.heldClamp()
    if (!held) return null
    const rect = this.host.canvas.getBoundingClientRect()
    const shown = this.screen(held.plateId, held.handle.position, rect)
    const distance = Math.hypot(
      shown.x - (event.clientX - rect.left),
      shown.y - (event.clientY - rect.top)
    )
    return distance <= HANDLE_RADIUS ? held : null
  }

  /** Turns the clamp with the pointer, at its handle's height; Alt leaves it at any degree. */
  private turnTo(event: PointerEvent, drag: TurnDrag) {
    if (!drag.moved) {
      const travel = Math.hypot(event.clientX - drag.x, event.clientY - drag.y)
      if (travel <= CLICK_TOLERANCE) return
      drag.moved = true
    }
    this.host.aim(event)
    const { pivot, position } = drag.handle
    const hit = this.host.raycaster.ray.intersectPlane(
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -position[2]),
      new THREE.Vector3()
    )
    if (!hit) return
    const at: Vec2 = [hit.x - this.host.offset(drag.plateId), hit.y]
    const { instance } = drag
    drag.placed = clampTurned(
      instance,
      pivot,
      [position[0], position[1]],
      at,
      event.altKey
    )
    this.showTurn(drag)
    this.events.drag({
      delta: ZERO,
      snappedTo: null,
      angle: drag.placed.rotation[2],
    })
    this.refresh()
  }

  /** Draws the clamp turned as the drag has it. */
  private showTurn({ plateId, instance, placed }: TurnDrag) {
    const delta = placed.position.map(
      (value, axis) => value - instance.position[axis]
    ) as Point3
    this.host
      .view(plateId)
      ?.setPreview(
        { kind: "fixture", id: instance.id },
        delta,
        placed.rotation[2]
      )
  }

  private endTurn(drag: TurnDrag) {
    this.turnDrag = null
    this.release(drag.pointerId)
    this.host.canvas.style.cursor = ""
    this.events.drag(null)
    const { plateId, instance, placed } = drag
    const turned = placed.rotation[2] !== instance.rotation[2]
    if (!turned || !this.events.turn(plateId, instance.id, placed))
      this.host
        .view(plateId)
        ?.setPreview({ kind: "fixture", id: instance.id }, null)
    this.refresh()
  }

  private cancelTurn() {
    const drag = this.turnDrag
    if (!drag) return
    this.endTurn({ ...drag, placed: drag.instance })
  }

  /** Grabs the selected item at a world point; the pointer's travel from `start` moves it. */
  private startDrag(
    selection: ArrangeSelection,
    pointerId: number,
    start: { clientX: number; clientY: number },
    grab: THREE.Vector3,
    direct = false
  ) {
    const view = this.host.view(selection.plateId)
    if (!view) return
    const points = view.setupPoints()
    this.drag = {
      pointerId,
      plateId: selection.plateId,
      item: selection.item,
      grab: grab.clone(),
      axes: direct ? "xy" : this.state.axes,
      direct,
      own: points.filter((candidate) => this.isOwn(candidate, selection)),
      targets: points.filter((candidate) => !this.isOwn(candidate, selection)),
      x: start.clientX,
      y: start.clientY,
      delta: ZERO,
      snapped: null,
      moved: false,
    }
    this.hold(pointerId)
    this.host.canvas.style.cursor = "grabbing"
  }

  /**
   * The cutout under the pointer, in its plate's bed coordinates; none where a piece, a clamp or
   * a design is in the way, as a piece lodged in another's cutout is.
   */
  private cutoutAt(
    event: MouseEvent
  ):
    | (CutoutSelection & { point: { x: number; y: number }; distance: number })
    | null {
    const item = this.itemAt(event)
    if (item && !this.isBackground(item.plateId, item.item)) return null
    this.host.aim(event)
    const { ray } = this.host.raycaster
    let best:
      | (CutoutSelection & {
          point: { x: number; y: number }
          distance: number
        })
      | null = null
    for (const [plateId, view] of this.host.views()) {
      const plate = view.plate
      const stock = plate.stock
      if (!stock?.cutouts?.length) continue
      const z = plate.stockAnchor[2] + stock.height
      const hit = ray.intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 0, 1), -z),
        new THREE.Vector3()
      )
      if (!hit) continue
      const point = { x: hit.x - this.host.offset(plateId), y: hit.y }
      const index = cutoutAtPoint(plate, point)
      if (index === null) continue
      const distance = ray.origin.distanceTo(hit)
      if (!best || distance < best.distance)
        best = { plateId, index, point, distance }
    }
    return best
  }

  /** The selected cutout's handle nearest the pointer, in CSS pixels. */
  private cutoutHandleAt(event: MouseEvent): CutoutHandle | null {
    const selection = this.state.cutout
    if (!selection) return null
    const view = this.host.view(selection.plateId)
    if (!view) return null
    const handles = cutoutHandlePositions(view.plate, selection.index)
    const rect = this.host.canvas.getBoundingClientRect()
    const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    return nearestCutoutHandle(handles, at, (position) =>
      this.screen(selection.plateId, position, rect)
    )
  }

  /** What a press pulls of the selected cutout: a handle, or all of it from inside. */
  private cutoutGrabAt(event: MouseEvent): CutoutGrab | null {
    const selection = this.state.cutout
    if (!selection) return null
    const handle = this.cutoutHandleAt(event)
    if (handle) return { selection, handle, point: null }
    const under = this.cutoutAt(event)
    return under && sameCutout(under, selection)
      ? { selection, handle: null, point: under.point }
      : null
  }

  private startCutoutDrag(
    { selection, handle, point }: CutoutGrab,
    start: { pointerId: number; clientX: number; clientY: number }
  ) {
    const plate = this.host.view(selection.plateId)?.plate
    const cut = plate?.stock?.cutouts?.[selection.index]
    if (!plate || !cut) return
    this.cutoutDrag = {
      pointerId: start.pointerId,
      selection,
      handle,
      original: cut,
      start: point && stockLocalPoint(plate, point),
      cut,
      x: start.clientX,
      y: start.clientY,
      moved: false,
    }
    this.hold(start.pointerId)
    this.host.canvas.style.cursor = "grabbing"
    this.refresh()
  }

  /** Returns whether the pointer move was the arranger's. */
  pointerMove(event: PointerEvent) {
    if (this.cutoutDrag?.pointerId === event.pointerId) {
      this.cutoutDragTo(event, this.cutoutDrag)
      return true
    }
    if (this.turnDrag?.pointerId === event.pointerId) {
      this.turnTo(event, this.turnDrag)
      return true
    }
    if (this.drag?.pointerId === event.pointerId) {
      this.dragTo(event, this.drag)
      return true
    }
    const { press } = this
    if (press) {
      const travel = Math.hypot(
        event.clientX - press.x,
        event.clientY - press.y
      )
      const selection = this.state.selection
      if (
        travel > CLICK_TOLERANCE &&
        selection &&
        press.pointerId === event.pointerId
      ) {
        // Pulling one of the item's own points grabs the item there; pulling another item's
        // point drawn over the item grabs the item where it was pressed.
        const [x, y, z] = press.point.position
        const grab = this.isOwn(press.point)
          ? new THREE.Vector3(x + this.host.offset(selection.plateId), y, z)
          : press.grab
        if (grab) {
          this.press = null
          this.startDrag(
            selection,
            press.pointerId,
            { clientX: press.x, clientY: press.y },
            grab
          )
          if (this.drag) this.dragTo(event, this.drag)
        }
      }
      return true
    }
    const picking = !!this.state.picking
    const cutout = !!this.state.cutout
    const moving = !!this.state.moving && !!this.state.selection
    const hover = !event.buttons && (picking || cutout || moving)
    const hasHoles = !!this.state.screwHoles?.some(
      ({ holes }) => holes.length > 0
    )
    if (event.buttons && this.holeHover) {
      // The press turns or pans the view from the hole: the pointer no longer offers it.
      this.holeHover = false
      this.host.canvas.style.cursor = ""
    }
    if (event.buttons || (!hover && !hasHoles && !this.heldClamp()))
      return false
    // Hovering looks for points, items and free holes once per frame. A hole-only hover
    // leaves the event to the view controls, so it cannot prevent orbiting or panning.
    this.hoverEvent = event
    this.hoverFrame ||= requestAnimationFrame(() => {
      this.hoverFrame = 0
      if (this.hoverEvent) this.hoverAt(this.hoverEvent)
    })
    return hover
  }

  /** Returns whether the pointer release ended the arranger's drag or point press. */
  pointerUp(event: PointerEvent) {
    const { drag, press } = this
    if (this.cutoutDrag?.pointerId === event.pointerId) {
      const cutout = this.cutoutDrag
      this.cutoutDrag = null
      this.release(cutout.pointerId)
      this.host.canvas.style.cursor = ""
      const changed =
        cutout.moved &&
        (cutout.cut.x !== cutout.original.x ||
          cutout.cut.y !== cutout.original.y ||
          cutout.cut.width !== cutout.original.width ||
          cutout.cut.depth !== cutout.original.depth)
      if (changed)
        this.events.changeCutout(
          cutout.selection.plateId,
          cutout.selection.index,
          cutout.cut
        )
      this.events.cutoutDrag(null)
      this.refresh()
      return true
    }
    if (this.turnDrag?.pointerId === event.pointerId) {
      this.endTurn(this.turnDrag)
      return true
    }
    if (drag?.pointerId === event.pointerId) {
      this.drag = null
      this.release(event.pointerId)
      this.host.canvas.style.cursor = drag.direct ? "" : "grab"
      // A press on a stock or clamp that never travelled is a click, on whatever is drawn there.
      if (drag.direct && !drag.moved) return false
      this.events.drag(null)
      if (drag.moved && !isZero(drag.delta))
        this.commit(drag.plateId, drag.item, drag.delta)
      else this.host.view(drag.plateId)?.setPreview(drag.item, null)
      this.refresh()
      return true
    }
    if (press?.pointerId === event.pointerId) {
      this.press = null
      this.release(event.pointerId)
      const travel = Math.hypot(
        event.clientX - press.x,
        event.clientY - press.y
      )
      if (travel <= CLICK_TOLERANCE) this.clickPoint(press.point)
      return true
    }
    return false
  }

  /**
   * A click that was not a drag: selects, or opens the menu for a secondary click. While picking
   * it picks what is under the pointer, and selects nothing.
   */
  click(event: PointerEvent, secondary: boolean) {
    const { picking } = this.state
    if (picking) {
      if (secondary) return
      if (picking.kind === "point") {
        const pick = this.pickAt(event)
        if (pick) this.events.pickPoint(picking.plateId, pick)
      } else if (picking.kind === "edges") {
        const edge = this.edgeAt(event)
        if (edge) this.events.pickEdge(picking.plateId, edge.ref)
      } else {
        const part = this.partAt(event, picking.plateId, picking.parts, true)
        if (part) this.events.pickPart(picking.plateId, part.index)
      }
      return
    }
    if (secondary) {
      this.openMenu(event)
      return
    }
    const path = this.pathAt(event)
    if (path) {
      this.events.selectPart(path.plateId, path.operationId, path.index)
      return
    }
    // The bed is what everything stands on: a click there is on empty space, which deselects.
    const hit = this.itemAt(event)
    if (hit && !this.isBackground(hit.plateId, hit.item)) {
      this.events.select(hit.plateId, hit.item)
      return
    }
    const cutout = this.cutoutAt(event)
    if (cutout) {
      this.events.selectCutout({
        plateId: cutout.plateId,
        index: cutout.index,
      })
      return
    }
    const onItem = !!hit && !this.isBackground(hit.plateId, hit.item)
    const hole =
      canAddOnHole({
        picking: false,
        moving: this.state.moving,
        onItem,
        onCutoutSelected: !!this.state.cutout,
      }) && this.holeUnderPointer(event)
    if (hole) {
      this.events.hole({
        ...hole,
        x: event.clientX,
        y: event.clientY,
      })
      return
    }
    this.events.select(this.host.plateAt(event), null)
  }

  leave() {
    if (
      this.drag ||
      this.turnDrag ||
      this.press ||
      (!this.holeHover &&
        !this.hover &&
        !this.hoverEdge &&
        !this.hoverPick &&
        !this.hoverPart)
    )
      return
    this.holeHover = false
    this.hover = null
    this.hoverEdge = null
    this.hoverPick = null
    this.hoverPart = null
    this.host.canvas.style.cursor = ""
    this.host.label(null)
    this.refresh()
  }

  /** Escape drops a drag, then a picked point; returns whether it did. */
  keyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !keyForViewer(event)) return false
    if (this.cutoutDrag) {
      this.cancelCutoutDrag()
      this.refresh()
      return true
    }
    if (this.turnDrag) {
      this.cancelTurn()
      return true
    }
    if (this.drag) {
      this.cancelDrag()
      this.refresh()
      return true
    }
    if (this.from) {
      this.setFrom(null)
      return true
    }
    return false
  }

  cancel() {
    this.cancelCutoutDrag()
    this.cancelDrag()
    this.cancelTurn()
    this.cancelPress()
    this.refresh()
  }

  dispose() {
    cancelAnimationFrame(this.hoverFrame)
    this.hoverEvent = null
  }

  private isOwn(point: SetupPoint, selection = this.state.selection) {
    if (!selection || !point.item) return false
    return (
      sameSetupItem(point.item, selection.item) ||
      // The design moves with the stock it is machined into.
      (selection.item.kind === "stock" && point.item.kind === "design")
    )
  }

  private markerStyle(point: SetupPoint, own: boolean): MarkerStyle {
    if (own) return "own"
    return point.item ? "target" : "anchor"
  }

  private markersFor(plateId: string): Marker[] | null {
    const { selection, moving, picking, cutout } = this.state
    if (picking) {
      // What a picked point snaps to, the one it snaps to now ringed.
      if (picking.kind !== "point" || picking.plateId !== plateId) return null
      const snapped = this.hoverPick?.target?.key
      return picking.targets.flatMap((target) => {
        const marker: Marker = { position: target.position, style: "target" }
        return target.key === snapped
          ? [marker, { ...marker, ring: true }]
          : [marker]
      })
    }
    if (cutout?.plateId === plateId) {
      const view = this.host.view(plateId)
      if (!view) return null
      const drag =
        this.cutoutDrag && sameCutout(this.cutoutDrag.selection, cutout)
          ? this.cutoutDrag
          : null
      return cutoutHandlePositions(view.plate, cutout.index, drag?.cut).map(
        ({ handle, position }) => ({
          position,
          style: "own",
          ring: drag?.handle === handle,
        })
      )
    }
    if (selection?.plateId !== plateId) return null
    const handle = this.handleMarkers()
    if (!moving) return handle
    const view = this.host.view(plateId)
    if (!view) return handle
    const pending =
      this.pending?.plateId === plateId ? this.pending.delta : null
    const delta = this.drag?.delta ?? pending ?? ZERO
    const snapped = this.drag?.snapped
    const rings = new Set(
      [this.from, this.hover, snapped?.own, snapped?.target].flatMap(
        (point) => point?.key ?? []
      )
    )
    const points = view.setupPoints().flatMap((point) => {
      const own = this.isOwn(point)
      const position = own ? plus(point.position, delta) : point.position
      const style = this.markerStyle(point, own)
      const marker = { position, style }
      return rings.has(point.key)
        ? [marker, { ...marker, ring: true }]
        : [marker]
    })
    return handle ? [...points, ...handle] : points
  }

  /** The white handle that turns the selected clamp, where a drag has it; none as it is moved. */
  private handleMarkers(): Marker[] | null {
    const { turnDrag } = this
    const held = this.drag?.moved || this.pending ? null : this.heldClamp()
    if (!held) return null
    const turned = turnDrag && {
      ...turnDrag.instance,
      ...turnDrag.placed,
    }
    const handle = turned
      ? clampHandle(turned, [turnDrag.handle.pivot])
      : held.handle
    if (!handle) return null
    const { position } = handle
    return [
      { position, style: "handle" },
      { position, style: "own", ring: true },
    ]
  }

  private refresh() {
    const { selection, cutout } = this.state
    const drag =
      this.cutoutDrag && cutout && sameCutout(this.cutoutDrag.selection, cutout)
        ? this.cutoutDrag
        : null
    for (const [plateId, view] of this.host.views()) {
      view.select(selection?.plateId === plateId ? selection.item : null)
      view.setCutoutPreview(
        drag?.selection.plateId === plateId
          ? { index: drag.selection.index, cut: drag.cut }
          : null
      )
      view.showMarkers(this.markersFor(plateId))
      view.showEdges(this.edgesFor(plateId))
    }
    this.host.invalidate()
  }

  /**
   * The edges chosen so far and the one under the pointer, while edges are picked; the outline of
   * the part under the pointer, while parts are.
   */
  private edgesFor(plateId: string): EdgeHighlight[] | null {
    const { picking, cutout } = this.state
    if (cutout?.plateId === plateId) {
      const view = this.host.view(plateId)
      if (!view) return null
      const drag =
        this.cutoutDrag && sameCutout(this.cutoutDrag.selection, cutout)
          ? this.cutoutDrag
          : null
      const corners = cutoutOutlinePositions(
        view.plate,
        cutout.index,
        drag?.cut
      )
      return corners.map((start, index) => ({
        start,
        end: corners[(index + 1) % corners.length],
        hovered: true,
      }))
    }
    if (picking?.kind === "parts") {
      const part = this.hoverPart
      if (picking.plateId !== plateId || !part) return null
      const [x0, y0, z] = part.min
      const [x1, y1] = part.max
      const corners: Point3[] = [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ]
      return corners.map((start, index) => ({
        start,
        end: corners[(index + 1) % corners.length],
        hovered: true,
      }))
    }
    const view = this.host.view(plateId)
    if (picking?.kind !== "edges" || picking.plateId !== plateId || !view)
      return null
    const hovered = this.hoverEdge
    const chosen = plateItemEdges(view.plate).filter(
      (edge) =>
        picking.edges.some((ref) => sameEdge(ref, edge.ref)) &&
        !(hovered && sameEdge(hovered.ref, edge.ref))
    )
    return [
      ...chosen.map(({ start, end }) => ({ start, end, hovered: false })),
      ...(hovered
        ? [{ start: hovered.start, end: hovered.end, hovered: true }]
        : []),
    ]
  }

  /**
   * The path under the pointer, where it meets the height the paths are drawn at: the one whose
   * cuts pass nearest, within a few pixels. With `inside`, as picking parts does, else the
   * smallest whose cuts lie around the pointer (a pad's clearing, a loop around a pad).
   */
  private partAt(
    event: MouseEvent,
    plateId: string,
    parts: readonly PickablePart[],
    inside: boolean
  ): PickablePart | null {
    if (!parts.length) return null
    this.host.aim(event)
    const { ray } = this.host.raycaster
    const offset = this.host.offset(plateId)
    const rect = this.host.canvas.getBoundingClientRect()
    let nearest: PickablePart | null = null
    let distance = Infinity
    let around: PickablePart | null = null
    let smallest = Infinity
    let reach: number | null = null
    for (const part of parts) {
      const z = part.min[2] + PATH_DISPLAY_LIFT
      this.partPlane.constant = -z
      const hit = ray.intersectPlane(this.partPlane, this.partHit)
      if (!hit) continue
      const x = hit.x - offset
      const { y } = hit
      // The paths lie at one height, so the pixels reach as far for each.
      reach ??= PART_RADIUS / this.pixelsPerMillimetre(plateId, [x, y, z], rect)
      const [x0, y0] = part.min
      const [x1, y1] = part.max
      if (x < x0 - reach || x > x1 + reach || y < y0 - reach || y > y1 + reach)
        continue
      const [ox, oy] = part.origin
      const away = nearestCut(part.cuts, x - ox, y - oy)
      if (away <= reach && away < distance) {
        nearest = part
        distance = away
      }
      const area = (x1 - x0) * (y1 - y0)
      if (inside && area < smallest) {
        around = part
        smallest = area
      }
    }
    return nearest ?? around
  }

  /** How many CSS pixels a millimetre along X spans at a point of the plate's bed. */
  private pixelsPerMillimetre(plateId: string, point: Point3, rect: DOMRect) {
    const a = this.screen(plateId, point, rect)
    const b = this.screen(plateId, [point[0] + 1, point[1], point[2]], rect)
    return Math.max(Math.hypot(b.x - a.x, b.y - a.y), 1e-6)
  }

  /** The edge of the picking plate nearest the pointer on screen, within reach. */
  private edgeAt(event: MouseEvent): ItemEdge | null {
    const { picking } = this.state
    if (picking?.kind !== "edges") return null
    const view = this.host.view(picking.plateId)
    if (!view) return null
    const rect = this.host.canvas.getBoundingClientRect()
    const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    let best: ItemEdge | null = null
    let nearest = EDGE_RADIUS
    for (const edge of plateItemEdges(view.plate)) {
      const distance = distanceToSegment(
        at,
        this.screen(picking.plateId, edge.start, rect),
        this.screen(picking.plateId, edge.end, rect)
      )
      if (distance < nearest) {
        best = edge
        nearest = distance
      }
    }
    return best
  }

  private setFrom(point: SetupPoint | null) {
    this.from = point
    this.reportPick({ from: point, notice: null })
    this.refresh()
  }

  /** Tells the owner about the picked point or a notice; an empty pick only once. */
  private reportPick(pick: ArrangePick) {
    const empty = !pick.from && !pick.notice
    if (empty && this.pickEmpty) return
    this.pickEmpty = empty
    this.events.pick(pick)
  }

  private hold(pointerId: number) {
    this.host.controls.enabled = false
    this.host.canvas.setPointerCapture(pointerId)
  }

  private release(pointerId: number) {
    this.host.controls.enabled = true
    if (this.host.canvas.hasPointerCapture(pointerId))
      this.host.canvas.releasePointerCapture(pointerId)
  }

  private cancelDrag() {
    const { drag } = this
    if (!drag) return
    this.drag = null
    this.release(drag.pointerId)
    this.host.view(drag.plateId)?.setPreview(drag.item, null)
    this.host.canvas.style.cursor = ""
    this.events.drag(null)
  }

  private cancelCutoutDrag() {
    const drag = this.cutoutDrag
    if (!drag) return
    this.cutoutDrag = null
    this.release(drag.pointerId)
    this.host.canvas.style.cursor = ""
    this.events.cutoutDrag(null)
  }

  private cancelPress() {
    if (!this.press) return
    this.release(this.press.pointerId)
    this.press = null
  }

  /** A point on the screen, in CSS pixels from the canvas corner, with its depth. */
  private screen(plateId: string, point: Point3, rect: DOMRect) {
    const projected = this.projected
      .set(point[0] + this.host.offset(plateId), point[1], point[2])
      .project(this.host.camera)
    return {
      x: ((projected.x + 1) / 2) * rect.width,
      y: ((1 - projected.y) / 2) * rect.height,
      depth: projected.z,
    }
  }

  /** The point of the selected plate nearest the pointer in move mode, as `betterPick` weighs. */
  private pointAt(event: MouseEvent): SetupPoint | null {
    const { selection, moving, picking } = this.state
    const plateId = moving && !picking ? selection?.plateId : undefined
    if (!plateId) return null
    const view = this.host.view(plateId)
    if (!view) return null
    const rect = this.host.canvas.getBoundingClientRect()
    const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    let best: PointPick | null = null
    for (const point of view.setupPoints()) {
      const shown = this.screen(plateId, point.position, rect)
      const distance = Math.hypot(shown.x - at.x, shown.y - at.y)
      if (distance > PICK_RADIUS) continue
      const candidate = {
        point,
        distance,
        own: this.isOwn(point),
        depth: shown.depth,
      }
      if (betterPick(candidate, best)) best = candidate
    }
    return best?.point ?? null
  }

  /** Where the pointer is on the selected item; null when it is not on it. */
  private grabAt(event: MouseEvent): THREE.Vector3 | null {
    const selection = this.state.selection
    const hit = this.itemAt(event)
    if (
      !hit ||
      !selection ||
      hit.plateId !== selection.plateId ||
      !sameSetupItem(hit.item, selection.item)
    )
      return null
    return hit.grab
  }

  /** The design, when the pointer is on a plate's work origin axes; they draw over everything. */
  private designAt(event: MouseEvent): ItemUnderPointer | null {
    const rect = this.host.canvas.getBoundingClientRect()
    const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    let best: (ItemUnderPointer & { distance: number }) | null = null
    for (const [plateId, view] of this.host.views()) {
      const origin = view.plate.workOrigin
      const center = this.screen(plateId, origin, rect)
      const distance = Math.min(
        ...AXES.map((axis) => {
          const end = this.screen(
            plateId,
            [
              origin[0] + axis.x * WORK_AXIS_LENGTH,
              origin[1] + axis.y * WORK_AXIS_LENGTH,
              origin[2] + axis.z * WORK_AXIS_LENGTH,
            ],
            rect
          )
          return distanceToSegment(at, center, end)
        })
      )
      if (distance > DESIGN_RADIUS || (best && best.distance <= distance))
        continue
      best = {
        plateId,
        item: { kind: "design" },
        grab: new THREE.Vector3(
          origin[0] + this.host.offset(plateId),
          origin[1],
          origin[2]
        ),
        distance,
      }
    }
    return best
  }

  /**
   * What a click picks while a point is picked: the target nearest the pointer within the snap
   * radius, unless Alt is held, else the point of a shown surface of the plate (the bed, a
   * fixture, the stock) under it; null over neither.
   */
  private pickAt(event: MouseEvent): PickedPoint | null {
    const { picking } = this.state
    if (picking?.kind !== "point") return null
    const target = event.altKey
      ? null
      : this.targetAt(event, picking.plateId, picking.targets)
    if (target) return { position: target.position, target }
    const view = this.host.view(picking.plateId)
    if (!view) return null
    this.host.aim(event)
    const hit = view.itemHit(this.host.raycaster)
    if (!hit) return null
    const { x, y, z } = hit.point
    const position: Point3 = [
      millimetres(x - this.host.offset(picking.plateId)) + 0,
      millimetres(y) + 0,
      millimetres(z) + 0,
    ]
    return { position, target: null }
  }

  /**
   * The target nearest the pointer on screen, within the snap radius; of two within a pixel of
   * each other, the one nearer to the eye.
   */
  private targetAt(
    event: MouseEvent,
    plateId: string,
    targets: readonly PickTarget[]
  ): PickTarget | null {
    const rect = this.host.canvas.getBoundingClientRect()
    const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    let best: { target: PickTarget; distance: number; depth: number } | null =
      null
    for (const target of targets) {
      const shown = this.screen(plateId, target.position, rect)
      const distance = Math.hypot(shown.x - at.x, shown.y - at.y)
      if (distance > SNAP_RADIUS) continue
      const better =
        !best ||
        (Math.abs(distance - best.distance) > 1
          ? distance < best.distance
          : shown.depth < best.depth)
      if (better) best = { target, distance, depth: shown.depth }
    }
    return best?.target ?? null
  }

  /** The item under the pointer, the nearest along the picking ray. */
  /** The machine's bed, or a bed on it: what a click selects nothing on. */
  private isBackground(plateId: string, item: SetupItemRef) {
    if (item.kind === "bed") return true
    if (item.kind !== "fixture") return false
    const fixture = this.host
      .view(plateId)
      ?.plate.fixtures?.find(({ id }) => id === item.id)
    return !!fixture && isBedKind(fixture.definition.kind)
  }

  /** The free hole under the pointer, in the plate's bed coordinates. */
  private holeUnderPointer(
    event: MouseEvent
  ): { plateId: string; hole: Vec2 } | null {
    const screwHoles = this.state.screwHoles
    if (!screwHoles?.length) return null
    this.host.aim(event)
    const { ray } = this.host.raycaster
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hit = ray.intersectPlane(plane, new THREE.Vector3())
    if (!hit) return null
    let best: { plateId: string; hole: Vec2; distance: number } | null = null
    for (const { plateId, holes } of screwHoles) {
      if (!holes.length) continue
      const point: Vec2 = [hit.x - this.host.offset(plateId), hit.y]
      const hole = holeAtPoint(point, holes)
      if (!hole) continue
      const distance = Math.hypot(hole[0] - point[0], hole[1] - point[1])
      if (!best || distance < best.distance) best = { plateId, hole, distance }
    }
    return best ? { plateId: best.plateId, hole: best.hole } : null
  }

  private itemAt(event: MouseEvent): ItemUnderPointer | null {
    const design = this.designAt(event)
    if (design) return design
    this.host.aim(event)
    let best: (ItemUnderPointer & { distance: number }) | null = null
    for (const [plateId, view] of this.host.views()) {
      const hit = view.itemHit(this.host.raycaster)
      if (hit && (!best || hit.distance < best.distance))
        best = {
          plateId,
          item: hit.item,
          grab: hit.point,
          distance: hit.distance,
        }
    }
    return best
  }

  /**
   * The path a click selects: one drawn over the stock comes before what it cuts, and the
   * design's axes, over everything, before it.
   */
  private pathAt(event: MouseEvent) {
    const { paths } = this.state
    if (!paths || this.designAt(event)) return null
    const path = this.partAt(event, paths.plateId, paths.parts, false)
    return path && { ...path, plateId: paths.plateId }
  }

  /** Offers the free hole under the pointer, unless a click there selects something else first. */
  private holeHoverAt(event: PointerEvent, moving: boolean): boolean {
    const hole = this.holeUnderPointer(event)
    if (!hole || this.pathAt(event) || this.cutoutAt(event)) {
      this.holeHover = false
      return false
    }
    const hit = this.itemAt(event)
    const onItem = !!hit && !this.isBackground(hit.plateId, hit.item)
    if (
      !canAddOnHole({
        picking: false,
        moving,
        onItem,
        onCutoutSelected: !!this.state.cutout,
      })
    ) {
      this.holeHover = false
      return false
    }
    this.holeHover = true
    this.host.canvas.style.cursor = "pointer"
    return true
  }

  private hoverAt(event: PointerEvent) {
    if (this.state.picking) {
      this.holeHover = false
      this.pickHoverAt(event)
      return
    }
    // Move mode may have ended since the pointer moved.
    const { moving, selection } = this.state
    const canvas = this.host.canvas
    if (this.state.cutout) {
      this.holeHover = false
      canvas.style.cursor = this.cutoutGrabAt(event) ? "grab" : ""
      return
    }
    if (this.clampHandleAt(event)) {
      this.holeHover = false
      canvas.style.cursor = "grab"
      return
    }
    if (this.holeHoverAt(event, moving)) return
    if (!moving || !selection) {
      canvas.style.cursor = ""
      return
    }
    const point = this.pointAt(event)
    if (point?.key !== this.hover?.key) {
      this.hover = point
      this.refresh()
    }
    if (point) {
      canvas.title = pointTitle(point)
      canvas.style.cursor = "pointer"
      return
    }
    canvas.removeAttribute("title")
    const hit = this.itemAt(event)
    const onSelected =
      !!hit &&
      hit.plateId === selection.plateId &&
      sameSetupItem(hit.item, selection.item)
    canvas.style.cursor = onSelected ? "grab" : ""
  }

  /**
   * What a click would pick: a point, labelled with where it is and the target it snapped to,
   * or an edge with its name.
   */
  private pickHoverAt(event: PointerEvent) {
    const { picking } = this.state
    if (!picking) return
    const canvas = this.host.canvas
    if (picking.kind === "point") {
      const pick = this.pickAt(event)
      const snapped = pick?.target?.key !== this.hoverPick?.target?.key
      this.hoverPick = pick
      this.host.label(
        pick && {
          plateId: picking.plateId,
          position: pick.position,
          text: pickedText(pick),
        }
      )
      if (snapped) this.refresh()
      canvas.style.cursor = pick?.target ? "pointer" : "crosshair"
      return
    }
    if (picking.kind === "parts") {
      const part = this.partAt(event, picking.plateId, picking.parts, true)
      if (part?.index !== this.hoverPart?.index) {
        this.hoverPart = part
        this.refresh()
      }
      if (part) canvas.title = part.label
      else canvas.removeAttribute("title")
      canvas.style.cursor = part ? "pointer" : "crosshair"
      return
    }
    const edge = this.edgeAt(event)
    const changed =
      !edge || !this.hoverEdge
        ? edge !== this.hoverEdge
        : !sameEdge(edge.ref, this.hoverEdge.ref)
    if (changed) {
      this.hoverEdge = edge
      this.refresh()
    }
    if (edge) canvas.title = edge.label
    else canvas.removeAttribute("title")
    canvas.style.cursor = edge ? "pointer" : "crosshair"
  }

  /** Where the grabbed point goes: on the bed-parallel plane through it, or along one axis. */
  private constrained(drag: Drag) {
    const { ray } = this.host.raycaster
    const [x, y, z] = moveAxesMask(drag.axes)
    if (x && y)
      return ray.intersectPlane(
        new THREE.Plane(new THREE.Vector3(0, 0, 1), -drag.grab.z),
        new THREE.Vector3()
      )
    if (x) return nearestOnLine(ray, drag.grab, AXES[0])
    if (y) return nearestOnLine(ray, drag.grab, AXES[1])
    if (z) return nearestOnLine(ray, drag.grab, AXES[2])
    return null
  }

  /** The nearest pair of a moving point and another point within the snap radius, if any. */
  private snapFor(drag: Drag, delta: Point3) {
    const rect = this.host.canvas.getBoundingClientRect()
    const mask = moveAxesMask(drag.axes)
    let best: Drag["snapped"] = null
    let nearest = SNAP_RADIUS
    for (const own of drag.own) {
      const moved = plus(own.position, delta)
      const at = this.screen(drag.plateId, moved, rect)
      for (const target of drag.targets) {
        const aligned = moved.map((value, axis) =>
          mask[axis] ? target.position[axis] : value
        ) as Point3
        const to = this.screen(drag.plateId, aligned, rect)
        const distance = Math.hypot(to.x - at.x, to.y - at.y)
        if (distance < nearest) {
          best = { own, target }
          nearest = distance
        }
      }
    }
    return best
  }

  /**
   * The displacement that keeps a dragged clamp on its screw. `raw` follows the chosen axis; a
   * clamp at an angle still leaves it a little, since its screw holds it.
   */
  private clampSlideFor(drag: Drag, raw: Point3): Point3 | null {
    const item = drag.item
    if (item.kind !== "fixture" || drag.axes === "z") return null
    const view = this.host.view(drag.plateId)
    const instance = view?.plate.fixtures?.find(({ id }) => id === item.id)
    if (!instance) return null
    const holes = this.state.clampHoles?.(drag.plateId, item.id)
    if (!holes) return null
    return clampDelta(instance, raw, holes.holes, holes.free)
  }

  /**
   * The displacement that rests a stock against the shank of a screw beside it, and what it rests
   * against; null when the axes it moves along do not bring it there.
   */
  private screwSnapFor(
    drag: Drag,
    raw: Point3
  ): { delta: Point3; label: string } | null {
    if (!this.state.snap || drag.item.kind !== "stock" || drag.axes === "z")
      return null
    const view = this.host.view(drag.plateId)
    const plate = view?.plate
    if (!view || !plate?.stock) return null
    const rect = this.host.canvas.getBoundingClientRect()
    const grab: Point3 = [
      drag.grab.x - this.host.offset(drag.plateId),
      drag.grab.y,
      drag.grab.z,
    ]
    const pixels = this.pixelsPerMillimetre(drag.plateId, grab, rect)
    if (!Number.isFinite(pixels) || pixels <= 0) return null
    // Plates drawn on one bed share its screws: a stock may rest on one found with another's.
    const offset = this.host.offset(drag.plateId)
    const stops = [...this.host.views()].flatMap(([plateId, other]) =>
      this.host.offset(plateId) === offset
        ? stockStops(
            (other.plate.fixtures ?? []).filter(
              ({ id }) => !this.state.hiddenFixtures?.[plateId]?.includes(id)
            )
          )
        : []
    )
    const rested = restOnStop(
      stockCorners({
        stock: plate.stock,
        stockAnchor: plate.stockAnchor,
        stockTurn: plate.stockTurn,
      }),
      [raw[0], raw[1]],
      stops,
      SNAP_RADIUS / pixels,
      moveAxesMask(drag.axes)
    )
    if (!rested) return null
    const { delta, stop } = rested
    return {
      delta: [delta[0], delta[1], raw[2]],
      label: stop.unidentified ? stop.name : SCREW_SHANK,
    }
  }

  private dragTo(event: PointerEvent, drag: Drag) {
    if (!drag.moved) {
      const travel = Math.hypot(event.clientX - drag.x, event.clientY - drag.y)
      if (travel <= CLICK_TOLERANCE) return
      drag.moved = true
      if (drag.direct) this.events.select(drag.plateId, drag.item)
    }
    this.host.aim(event)
    const target = this.constrained(drag)
    if (!target) return
    const raw: Point3 = [
      target.x - drag.grab.x,
      target.y - drag.grab.y,
      target.z - drag.grab.z,
    ]
    if (!raw.every(Number.isFinite)) return
    const clamp = event.altKey ? null : this.clampSlideFor(drag, raw)
    const snaps = clamp === null && !event.altKey
    // A direct drag looks for screws first. With the move tool, the points it shows come first.
    const direct = snaps && drag.direct ? this.screwSnapFor(drag, raw) : null
    const snapped =
      snaps && !direct && this.state.snap ? this.snapFor(drag, raw) : null
    const screw =
      direct ?? (snaps && !snapped ? this.screwSnapFor(drag, raw) : null)
    drag.snapped = snapped
    drag.delta =
      clamp ??
      screw?.delta ??
      (snapped
        ? plus(
            raw,
            alignment(
              plus(snapped.own.position, raw),
              snapped.target.position,
              drag.axes
            )
          )
        : (raw.map(toStep) as Point3))
    this.host.view(drag.plateId)?.setPreview(drag.item, drag.delta)
    this.events.drag({
      delta: drag.delta,
      snappedTo: snapped?.target.label ?? screw?.label ?? null,
    })
    this.refresh()
  }

  /** Shows the cutout at the pointer without writing it to the workspace. */
  private cutoutDragTo(event: PointerEvent, drag: CutoutDragState) {
    if (!drag.moved) {
      const travel = Math.hypot(event.clientX - drag.x, event.clientY - drag.y)
      if (travel <= CLICK_TOLERANCE) return
      drag.moved = true
    }
    const view = this.host.view(drag.selection.plateId)
    const stock = view?.plate.stock
    if (!view || !stock?.cutouts?.[drag.selection.index]) return
    this.host.aim(event)
    const z = view.plate.stockAnchor[2] + stock.height
    const hit = this.host.raycaster.ray.intersectPlane(
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -z),
      new THREE.Vector3()
    )
    if (!hit) return
    const local = stockLocalPoint(view.plate, {
      x: hit.x - this.host.offset(drag.selection.plateId),
      y: hit.y,
    })
    if (!local) return
    const { index } = drag.selection
    if (drag.handle)
      drag.cut = dragCutoutHandle(stock, index, drag.handle, local)
    else if (drag.start)
      drag.cut = moveCutout(stock, index, {
        dx: local.x - drag.start.x,
        dy: local.y - drag.start.y,
      })
    this.events.cutoutDrag({ ...drag.selection, cut: drag.cut })
    this.refresh()
  }

  private clickPoint(point: SetupPoint) {
    const selection = this.state.selection
    if (!selection || !this.state.moving) return
    if (this.isOwn(point)) {
      this.setFrom(this.from?.key === point.key ? null : point)
      return
    }
    if (!this.from) {
      this.reportPick({ from: null, notice: "pick-own-point" })
      return
    }
    this.commit(
      selection.plateId,
      selection.item,
      alignment(this.from.position, point.position, this.state.axes)
    )
  }

  /** Shows the move at once and hands it on; a refused move springs back. */
  private commit(plateId: string, item: SetupItemRef, delta: Point3) {
    if (this.from) this.setFrom(null)
    if (isZero(delta)) return
    const view = this.host.view(plateId)
    view?.setPreview(item, delta)
    this.pending = { plateId, plate: view?.plate, delta }
    if (!this.events.move(plateId, item, delta)) {
      this.pending = null
      view?.setPreview(item, null)
    }
    this.refresh()
  }

  private openMenu(event: PointerEvent) {
    const { selection, moving } = this.state
    const point = moving && this.from ? this.pointAt(event) : null
    const from = this.from
    const offered =
      from && point && !this.isOwn(point) ? { from, to: point } : null
    if (!offered) {
      const hit = this.itemAt(event)
      const selected =
        !!hit &&
        !!selection &&
        hit.plateId === selection.plateId &&
        sameSetupItem(hit.item, selection.item)
      if (hit && !selected) this.events.select(hit.plateId, hit.item)
    }
    this.events.menu({ x: event.clientX, y: event.clientY, alignment: offered })
  }
}
