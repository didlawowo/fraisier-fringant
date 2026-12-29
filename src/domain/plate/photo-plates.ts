import materials from "@/data/materials.json"
import { kitForSetup } from "../fixtures/catalog"
import { stockPlace } from "../fixtures/bed-objects"
import type { PlanePoint } from "../fixtures/bed-photo"
import { heldStock } from "../fixtures/bed-pieces"
import type { BedFindings, BedPiece } from "../fixtures/bed-pieces"
import { hasScrewAt } from "../fixtures/bed-screws"
import { stockSupportHeight } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import { fail, newId, ok, toMicrometre } from "../primitives"
import type { Result } from "../primitives"
import {
  STOCK_CUTOUT_LIMIT,
  StockSchema,
  UNSPECIFIED_STOCK_NAME,
} from "../stock/stock"
import type { Stock, StockCutout } from "../stock/stock"
import type { WorkspaceCommand } from "../workspace/workspace"
import { createPlate, notice } from "./plate"
import type { Plate, PlateSetup } from "./plate"

/** A material offered when a piece is taken from the photo. */
export type PhotoMaterial = {
  readonly id: string
  readonly name: string
  readonly material: string
  readonly color: string
}

export const PHOTO_MATERIALS: readonly PhotoMaterial[] = materials
export const UNSPECIFIED_PHOTO_MATERIAL: PhotoMaterial = {
  id: "unspecified",
  name: UNSPECIFIED_STOCK_NAME,
  material: "Unspecified",
  color: "#a9b3c0",
}

/** A piece the photo proposes, as the user takes it. */
export type TakenPiece = {
  readonly name: string
  readonly piece: BedPiece
  readonly material: PhotoMaterial
  /** The confirmed stock size, in millimetres. */
  readonly width: number
  readonly depth: number
  /** Its thickness, which the photo does not tell, in millimetres. */
  readonly thickness: number
}

/** How far a point is from a piece's footprint; 0 over it. */
function distanceTo(
  { corner, width, depth }: BedPiece,
  [x, y]: readonly number[]
) {
  const beyond = (value: number, low: number, size: number) =>
    Math.max(low - value, 0, value - low - size)
  return Math.hypot(beyond(x, corner[0], width), beyond(y, corner[1], depth))
}

/** What is taken from the bed's photo. */
export type PhotoChoice = {
  /** Pieces that become plates of their own. */
  readonly added: readonly TakenPiece[]
  /** Pieces that are the stock of plates there are, and where that stock goes (`photoPlace`). */
  readonly moved: readonly {
    readonly plate: Plate
    readonly piece: BedPiece
    readonly place: PlanePoint
  }[]
  readonly clamps: readonly FixtureInstance[]
  /** Screws in the bed's holes, which go with the pieces as the clamps do. */
  readonly screws?: readonly FixtureInstance[]
  /** The fixtures of the plates on the same bed: a screw there is already is not added again. */
  readonly onBed?: readonly FixtureInstance[]
  /** The definitions of the clamps the photo shows, taken or not. */
  readonly found: ReadonlySet<string>
}

/** How near, in mm, a clamp of the same kind on a plate is the one the photo shows. */
const SAME_CLAMP = 10

/**
 * Where the photo shows the stock of a plate: the front-left corner of the piece of its size
 * (`stockPlace`), or null when it shows none.
 */
export function photoPlace(
  { stock, stockAnchor }: PlateSetup,
  { camera, photos, view, objects, clamps }: BedFindings
): PlanePoint | null {
  if (!stock) return null
  // The photo shows the bed's plane, Z 0: the stock's top is its height above what it lies on.
  const { width, depth } = stock
  const height = stockAnchor[2] + stock.height
  const others = objects.filter(({ kind }) => kind !== "stock")
  const { whole } = heldStock(objects, clamps, view)
  return stockPlace(camera, photos, view, [...whole, ...others], {
    width,
    depth,
    height,
  })
}

/**
 * The commands that bring what is taken from the photo to the project, one step to undo. A
 * plate's stock moves with the design on it, as dragging it does. Each clamp goes to the plate
 * of the piece nearest to it: one clamp on the bed is one fixture. A plate there is keeps its
 * fixtures, and gets no clamp where it has one of the kind (`SAME_CLAMP`). No screw is added in
 * a hole that has one, on whichever plate of the bed. `setup` is the bed new plates are on, and
 * `message` the notice they keep until it is dismissed.
 */
export function photoCommands(
  setup: PlateSetup,
  { added, moved, clamps, screws = [], onBed = [], found }: PhotoChoice,
  message: string
): Result<WorkspaceCommand[]> {
  const pieces = [...moved, ...added].map(({ piece }) => piece)
  const there = [
    ...onBed,
    ...[setup, ...moved.map(({ plate }) => plate.setup)].flatMap(
      ({ fixtures }) => fixtures
    ),
  ]
  const held = [
    ...clamps,
    ...screws.filter(({ position }) => !hasScrewAt(there, position)),
  ]
  const nearest = held.map(({ position }) =>
    pieces.reduce(
      (best, piece, index) =>
        distanceTo(piece, position) < distanceTo(pieces[best], position)
          ? index
          : best,
      0
    )
  )
  const clampsOf = (index: number) =>
    held.filter((_, at) => nearest[at] === index)
  const has = (plate: Plate, clamp: FixtureInstance) =>
    plate.setup.fixtures.some(
      ({ definition, position }) =>
        definition.id === clamp.definition.id &&
        Math.hypot(
          position[0] - clamp.position[0],
          position[1] - clamp.position[1]
        ) < SAME_CLAMP
    )
  const moves = moved.flatMap(({ plate, place }, index): WorkspaceCommand[] => {
    const [x, y] = plate.setup.stockAnchor
    const plateId = plate.id
    return [
      ...(plate.setup.stockLocked
        ? []
        : [
            {
              type: "plate.moveItem" as const,
              plateId,
              item: { kind: "stock" as const },
              delta: [
                toMicrometre(place[0] - x),
                toMicrometre(place[1] - y),
                0,
              ] as [number, number, number],
            },
          ]),
      ...clampsOf(index)
        .filter((clamp) => !has(plate, clamp))
        .map((fixture) => ({ type: "fixture.add", plateId, fixture }) as const),
    ]
  })
  if (!added.length) {
    const first = moved.at(0)
    if (!first) return ok([])
    return ok([...moves, { type: "plate.select", plateId: first.plate.id }])
  }
  const plates = platesFromPhoto(
    setup,
    added,
    added.map((_, index) => clampsOf(moved.length + index)),
    found,
    message
  )
  if (!plates.ok) return plates
  return ok([
    ...moves,
    { type: "plates.add", plates: plates.value, select: true },
  ])
}

/** How near a side of its piece, in mm, a cut-out reaches it. */
const AT_SIDE = 0.001

/**
 * A cut-out's place along one side of the stock, from its place on the piece: an end that
 * reached the piece's side stays on it, as no material was seen there, and another one moves by
 * `shift`. Null once it is outside the stock.
 */
function resizedSpan(
  start: number,
  length: number,
  seen: number,
  size: number,
  shift: number
) {
  const end = start + length
  const from = start <= AT_SIDE ? 0 : toMicrometre(Math.max(0, start + shift))
  const to =
    end >= seen - AT_SIDE ? size : toMicrometre(Math.min(size, end + shift))
  const kept = toMicrometre(to - from)
  if (kept <= 0) return null
  // The sum of two rounded lengths can pass the side by less than a micrometre.
  return { from, length: from + kept > size ? size - from - AT_SIDE : kept }
}

/**
 * The piece's cut-outs in stock of the confirmed size around the same centre. They are clipped
 * to it; one wholly outside it cannot be dropped silently.
 */
function resizedCutouts(
  piece: BedPiece,
  width: number,
  depth: number
): Result<StockCutout[]> {
  const resized: StockCutout[] = []
  for (const { cutout } of piece.cutouts) {
    const x = resizedSpan(
      cutout.x,
      cutout.width,
      piece.width,
      width,
      (width - piece.width) / 2
    )
    const y = resizedSpan(
      cutout.y,
      cutout.depth,
      piece.depth,
      depth,
      (depth - piece.depth) / 2
    )
    if (!x || !y) return fail("A cut-out disappears when the stock is resized.")
    resized.push({ x: x.from, y: y.from, width: x.length, depth: y.length })
  }
  return ok(resized)
}

/**
 * A plate for each piece, on `setup`'s bed and with its other fixtures: its stock where the photo
 * shows it, with the material and size confirmed by the user, and the work origin on its top
 * front-left corner. The setup's fixtures of a definition in `found` give way to the piece's own
 * `clamps`.
 */
function platesFromPhoto(
  setup: PlateSetup,
  taken: readonly TakenPiece[],
  clamps: readonly (readonly FixtureInstance[])[],
  found: ReadonlySet<string>,
  message: string
): Result<Plate[]> {
  const kept = setup.fixtures.filter(
    ({ definition }) => !found.has(definition.id)
  )
  const floor = kitForSetup(setup).tableTop
  const plates: Plate[] = []
  for (const [
    index,
    { name, piece, material, width, depth, thickness },
  ] of taken.entries()) {
    // Resizing around the centre keeps the piece where the photo showed it.
    const corner: PlanePoint = [
      toMicrometre(piece.corner[0] + (piece.width - width) / 2),
      toMicrometre(piece.corner[1] + (piece.depth - depth) / 2),
    ]
    const resized = resizedCutouts(piece, width, depth)
    if (!resized.ok) return resized
    const stock: Stock = {
      id: newId(),
      name: material.name,
      material: material.material,
      color: material.color,
      width,
      depth,
      height: thickness,
      ...(resized.value.length && {
        cutouts: resized.value.slice(0, STOCK_CUTOUT_LIMIT),
      }),
    }
    const parsed = StockSchema.safeParse(stock)
    if (!parsed.success)
      return fail(parsed.error.issues[0]?.message ?? "The stock is invalid.")
    const [x, y] = corner
    const z = stockSupportHeight(kept, corner, stock, floor)
    const plate = createPlate({
      ...setup,
      stock,
      stockSource: "assigned",
      stockAnchor: [x, y, z],
      stockRelativeTo: null,
      workOrigin: [x, y, toMicrometre(z + thickness)],
      workOriginAnchor: null,
      machineOrigin: false,
      fixtures: [...kept, ...clamps[index]],
    })
    plates.push({ ...plate, name, notices: [notice(message)] })
  }
  return ok(plates)
}
