/**
 * A measure's program as a plate the app compiles, checks and runs like any other: the piece as
 * it is known so far, and one routine of the machine's 3D probe for each shot.
 */
import { bedAnchors } from "../../../anchors/stored-anchors"
import { boxModel, fixtureInstance } from "../../../fixtures/definitions"
import type { FixtureInstance } from "../../../fixtures/definitions"
import type { FixtureKit } from "../../../fixtures/fixture-kit"
import { toMicrometre } from "../../../primitives"
import { stockFootprint } from "../../../stock/footprint"
import type { StockRectangle } from "../../../stock/footprint"
import type { Plate } from "../../../plate/plate"
import { stockTurned } from "../../../plate/stock-turn"
import { bindTools } from "../../../tools/tool-table"
import type { Tool } from "../../../tools/tool"
import { anchorPlacementAt } from "../../placement"
import { PROBING_STRATEGIES, newProbingOperation } from "../../strategies"
import { plateReach } from "../origin/reach"
import { estimateOf } from "./estimate"
import type { Estimate } from "./estimate"
import { topOf } from "./shots"
import type { Shot } from "./shots"
import type { Piece } from "./walls"
import type { World } from "./world"

/** How far above everything the probe travels between routines once it has touched a top, mm. */
const TRAVEL_ROOM = 2

export type MeasureContext = {
  readonly plates: readonly Plate[]
  readonly kit: FixtureKit
  readonly probe: Tool
}

/** Takes a point of a piece as if it were square to the bed to where the project's turn puts it. */
const turnedBy = ({ corner, width, depth }: Estimate, stockTurn: number) =>
  stockTurned({
    stock: { width: width.value, depth: depth.value },
    stockAnchor: [corner[0], corner[1], 0],
    stockTurn,
  })

/**
 * The largest rectangle of material around a start that ends at the walls its shot touches, in
 * the piece square to the bed.
 */
function landOf(shot: Shot, estimate: Estimate, turn: number): StockRectangle {
  const [startX, startY] = turnedBy(estimate, -turn)(shot.start)
  const at = [startX - estimate.corner[0], startY - estimate.corner[1]]
  const low = [0, 0]
  const high = [estimate.width.value, estimate.depth.value]
  const cuts = estimate.cutouts.map((cut) => ({
    from: [cut.x, cut.y],
    to: [cut.x + cut.width, cut.y + cut.depth],
  }))
  for (const { wall } of shot.touches) {
    const { axis, cutout, sign } = wall
    if (cutout === null) continue
    const cut = cuts[cutout]
    if (sign > 0) high[axis] = Math.min(high[axis], cut.from[axis])
    else low[axis] = Math.max(low[axis], cut.to[axis])
  }
  // What a cut-out still takes away is left out on the side that leaves the most material.
  for (const { from, to } of cuts) {
    const meets = [0, 1].every(
      (axis) => from[axis] < high[axis] && to[axis] > low[axis]
    )
    if (!meets) continue
    const trims = [0, 1].flatMap((axis) => {
      const side = high[1 - axis] - low[1 - axis]
      const found: { axis: number; end: number[]; to: number; area: number }[] =
        []
      if (to[axis] <= at[axis])
        found.push({
          axis,
          end: low,
          to: to[axis],
          area: (high[axis] - to[axis]) * side,
        })
      if (from[axis] >= at[axis])
        found.push({
          axis,
          end: high,
          to: from[axis],
          area: (from[axis] - low[axis]) * side,
        })
      return found
    })
    const trim = trims.sort((a, b) => b.area - a.area).at(0)
    if (trim) trim.end[trim.axis] = trim.to
  }
  return {
    x: toMicrometre(low[0]),
    y: toMicrometre(low[1]),
    width: toMicrometre(high[0] - low[0]),
    depth: toMicrometre(high[1] - low[1]),
  }
}

/** The rest of the piece around a land: boxes of its material that are not in it. */
function restOf(
  estimate: Estimate,
  land: StockRectangle,
  piece: Piece,
  turn: number,
  color: string
): FixtureInstance[] {
  const turned = turnedBy(estimate, turn)
  return stockFootprint({
    width: estimate.width.value,
    depth: estimate.depth.value,
    cutouts: [...estimate.cutouts, land],
  }).map((cell) => ({
    ...fixtureInstance({
      id: "measured-piece",
      name: piece.name,
      kind: "other",
      color,
      model: boxModel(cell.width, cell.depth, piece.thickness),
      defaultPosition: [0, 0, 0],
      defaultRotation: [0, 0, 0],
      defaultEnabled: true,
    } as unknown as Parameters<typeof fixtureInstance>[0]),
    position: [
      ...turned([
        toMicrometre(estimate.corner[0] + cell.x + cell.width / 2),
        toMicrometre(estimate.corner[1] + cell.y + cell.depth / 2),
      ]),
      piece.rest,
    ],
    rotation: [0, 0, turn],
    locked: true,
  }))
}

/** The plate that runs these shots, with the whole piece as its stock or only a part of it. */
function plateFor(
  { plates, kit, probe }: MeasureContext,
  world: World,
  piece: Piece,
  shots: readonly Shot[],
  land: StockRectangle | null
): Plate | null {
  const source = plates.find((plate) => plate.id === piece.plateId)
  if (!source?.setup.stock || !kit.probing) return null
  const { stock, anchors, stockTurn = 0 } = source.setup
  const estimate = estimateOf(piece, world.ball)
  const top = toMicrometre(piece.rest + piece.thickness)
  const width = land?.width ?? estimate.width.value
  const depth = land?.depth ?? estimate.depth.value
  // A stock turns about its own middle: a land's is not the piece's.
  const [middleX, middleY] = turnedBy(
    estimate,
    stockTurn
  )([
    estimate.corner[0] + (land?.x ?? 0) + width / 2,
    estimate.corner[1] + (land?.y ?? 0) + depth / 2,
  ])
  const x = toMicrometre(middleX - width / 2)
  const y = toMicrometre(middleY - depth / 2)
  const cutouts = land
    ? []
    : estimate.cutouts.map((cut) => ({
        x: cut.x,
        y: cut.y,
        width: cut.width,
        depth: cut.depth,
      }))
  let plate: Plate = {
    ...source,
    operations: [],
    groups: [],
    tools: [],
    notices: [],
    surveys: [],
    setup: {
      ...source.setup,
      stock: { ...stock, width, depth, cutouts },
      stockAnchor: [x, y, piece.rest],
      stockRelativeTo: undefined,
      workOriginAnchor: undefined,
      workOrigin: [x, y, top],
      fixtures: [
        ...source.setup.fixtures,
        ...(land ? restOf(estimate, land, piece, stockTurn, stock.color) : []),
      ],
    },
  }
  const bed = bedAnchors(anchors ?? undefined)
  const known = topOf(piece)
  // Heights are told from the piece's own top, which the first routine touches.
  const highest = Math.max(
    ...world.obstacles.map((obstacle) => obstacle.top),
    ...world.pieces.map((one) => topOf(one).z + topOf(one).error)
  )
  const travel = top + highest - (known.z - known.error) + TRAVEL_ROOM
  for (const [index, shot] of shots.entries()) {
    const strategy = PROBING_STRATEGIES.find((one) => one.id === shot.routine)
    if (!strategy) return null
    const { operation, preferredTools } = newProbingOperation(
      plate,
      probe,
      strategy,
      kit.probing
    )
    const placement = anchorPlacementAt(
      shot.start,
      bed,
      { kind: "probe-position" },
      null
    )
    const { source: origin } = operation
    if (!placement || origin.kind !== "probing" || origin.task !== "origin")
      return null
    const over = index > 0 && Number.isFinite(travel) ? travel : undefined
    const gap = shot.routine === "pocket-center"
    const height = gap ? top - shot.depth : over
    const next = {
      ...operation,
      source: {
        ...origin,
        params: {
          ...origin.params,
          routine: shot.routine,
          ...("corner" in shot ? { corner: shot.corner } : { axes: shot.axes }),
          distance: [shot.distance[0], shot.distance[1]] as [number, number],
          ...(!gap && { depth: shot.depth }),
          placement: {
            ...placement,
            ...(height !== undefined && { height: toMicrometre(height) }),
          },
        },
      },
    }
    const bound = bindTools(
      { ...plate, operations: [...plate.operations, next] },
      next,
      [origin.probe],
      { preferred: preferredTools, library: [probe] }
    )
    plate = {
      ...bound.plate,
      operations: [...plate.operations, bound.operation],
    }
  }
  return plate
}

/**
 * The plate that runs these shots, once the app's own check of where the probe comes down finds
 * nothing in the way; null when it does.
 */
export function programFor(
  context: MeasureContext,
  world: World,
  shots: readonly Shot[]
): Plate | null {
  const piece = world.pieces.find((one) => one.plateId === shots[0].plateId)
  if (!piece) return null
  const safe = (land: StockRectangle | null) => {
    const plate = plateFor(context, world, piece, shots, land)
    if (!plate) return null
    const reach = plateReach(plate, context.plates, [context.probe])
    return reach.some((each) => each.hazards.some((hazard) => hazard.blocking))
      ? null
      : plate
  }
  const whole = safe(null)
  if (whole || !piece.cutouts.length) return whole
  const estimate = estimateOf(piece, world.ball)
  const turn = context.plates.find((plate) => plate.id === piece.plateId)?.setup
    .stockTurn
  for (const shot of shots) {
    if (shot.routine === "pocket-center") continue
    const land = landOf(shot, estimate, turn ?? 0)
    if (land.width <= 0 || land.depth <= 0) continue
    const part = safe(land)
    if (part) return part
  }
  return null
}
