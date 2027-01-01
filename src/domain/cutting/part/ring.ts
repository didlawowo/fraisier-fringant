import type { Vec2, XYZ } from "../../geometry/frame"
import { EPSILON } from "../../geometry/millimetres"
import type { ContourMove, ContourPlan, TabZone } from "../contour"
import type { Ring } from "./region"

/** The descent stops this far above the stock, whose measured top is never exact. */
const APPROACH = 1
/** The steepest descent into the stock: 10 degrees. */
const MAX_SLOPE = Math.tan((10 * Math.PI) / 180)
/** Between close tabs, the steepest way back down before they are refused: 20 degrees. */
const MAX_TAB_SLOPE = Math.tan((20 * Math.PI) / 180)
/** How far apart the places tried for a tab are, mm. */
const TAB_STEP = 0.5
/** Turning less than this along a tab still counts as straight, radians. */
const STRAIGHT = (3 * Math.PI) / 180

export type RingCut = {
  readonly topZ: number
  readonly bottomZ: number
  readonly safeZ: number
  readonly depthPerPass: number
  readonly cutFeed: number
  readonly plungeFeed: number
}

/** Metal left under a ring: centres of the raised zones, all `width` long, `topZ` high. */
export type RingTabs = {
  readonly count: number
  readonly width: number
  readonly topZ: number
  /** Whether stock is there to hold a tab, `away` on the left of a point of the ring. */
  readonly holds: (point: Vec2, left: Vec2) => boolean
}

export type RingPlan = ContourPlan & {
  /** The move that starts the last lap, which goes as low as the tool ever does everywhere. */
  readonly lastLap: number
}

/** Distances along a closed ring. */
function measure(ring: Ring) {
  const along = [0]
  ring.forEach(([x, y], index) => {
    const [u, v] = ring[(index + 1) % ring.length]
    along.push(along[index] + Math.hypot(u - x, v - y))
  })
  const length = along[ring.length]
  const wrap = (distance: number) => ((distance % length) + length) % length
  /** The side of the ring a distance is on. */
  const sideAt = (distance: number) => {
    const wanted = wrap(distance)
    let low = 0
    let high = ring.length - 1
    while (low < high) {
      const middle = (low + high + 1) >> 1
      if (along[middle] <= wanted) low = middle
      else high = middle - 1
    }
    return { index: low, rest: wanted - along[low] }
  }
  const heading = (index: number): Vec2 => {
    const [x, y] = ring[index]
    const [u, v] = ring[(index + 1) % ring.length]
    const side = along[index + 1] - along[index] || 1
    return [(u - x) / side, (v - y) / side]
  }
  const pointAt = (distance: number): Vec2 => {
    const { index, rest } = sideAt(distance)
    const [x, y] = ring[index]
    const [dx, dy] = heading(index)
    return [x + dx * rest, y + dy * rest]
  }
  const leftAt = (distance: number): Vec2 => {
    const [dx, dy] = heading(sideAt(distance).index)
    return [-dy, dx]
  }
  return { along, length, wrap, pointAt, leftAt, heading }
}

export const ringLength = (ring: Ring) => measure(ring).length

/** How much the ring turns in all between two of its distances, radians. */
function turning(ring: Ring, measured: ReturnType<typeof measure>) {
  const { along, length, heading } = measured
  const turns = ring.map((_, index) => {
    const [ax, ay] = heading((index + ring.length - 1) % ring.length)
    const [bx, by] = heading(index)
    return Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by))
  })
  return (from: number, to: number) => {
    let sum = 0
    for (let lap = -1; lap <= 1; lap++)
      for (let index = 0; index < ring.length; index++) {
        const at = along[index] + lap * length
        if (at > from && at < to) sum += turns[index]
      }
    return sum
  }
}

type Place = { readonly at: number; readonly turn: number }

/**
 * Where the tabs go: evenly spread, each moved to a straight stretch near its even place when
 * there is one, and only where stock holds it. Null when they do not all fit.
 */
function tabCentres(
  ring: Ring,
  measured: ReturnType<typeof measure>,
  { count, width, holds }: RingTabs,
  reach: number
): number[] | null {
  const { length, pointAt, leftAt } = measured
  const spacing = length / count
  if (spacing <= reach) return null
  const turned = turning(ring, measured)
  const steps = Math.max(count * 8, Math.ceil(length / TAB_STEP))
  const step = length / steps
  const places = Array.from({ length: steps }, (_, index): Place | null => {
    const at = index * step
    const held = [-width / 2, -width / 4, 0, width / 4, width / 2].every(
      (along) => holds(pointAt(at + along), leftAt(at + along))
    )
    return held ? { at, turn: turned(at - width / 2, at + width / 2) } : null
  })
  const around = Math.max(1, Math.floor((spacing * 0.4) / step))
  let best: { cost: number; centres: number[] } | null = null
  for (let first = 0; first * step < spacing; first++) {
    const centres: number[] = []
    let cost = 0
    for (let tab = 0; tab < count; tab++) {
      const even = first + Math.round((tab * steps) / count)
      let chosen: { cost: number; at: number } | null = null
      for (let off = -around; off <= around; off++) {
        const index = even + off
        const place = places[((index % steps) + steps) % steps]
        const at = index * step
        const last = centres.at(-1)
        if (!place || (last !== undefined && at - last < reach)) continue
        const bent = place.turn > STRAIGHT ? 1 + place.turn : 0
        const price = bent + (Math.abs(off) / around) * 0.5
        if (!chosen || price < chosen.cost) chosen = { cost: price, at }
      }
      if (!chosen) break
      centres.push(chosen.at)
      cost += chosen.cost
    }
    if (centres.length < count) continue
    if (centres[0] + length - centres[count - 1] < reach) continue
    if (!best || cost < best.cost - 1e-9) best = { cost, centres }
  }
  return best?.centres ?? null
}

type Layout = { readonly origin: number; readonly zones: readonly TabZone[] }

/** The tabs' raised zones from the start of the cut, which is in the middle of a free stretch. */
function tabLayout(
  ring: Ring,
  measured: ReturnType<typeof measure>,
  tabs: RingTabs,
  bottomZ: number
): Layout | null {
  const { length, wrap } = measured
  const rise = tabs.topZ - bottomZ
  const steepest = (2 * rise) / MAX_TAB_SLOPE
  const centres = tabCentres(ring, measured, tabs, tabs.width + steepest)
  if (!centres) return null
  const free = centres.map(
    (centre, index) =>
      (index + 1 < centres.length ? centres[index + 1] : centres[0] + length) -
      centre -
      tabs.width
  )
  const ramps = free.map((room) => Math.min(rise / MAX_SLOPE, room / 2))
  const widest = free.indexOf(Math.max(...free))
  const from = centres[widest] + tabs.width / 2 + ramps[widest]
  const origin = wrap(from + (free[widest] - ramps[widest]) / 2)
  const zones = centres
    .map((centre, index): TabZone => {
      const start = wrap(centre - tabs.width / 2 - origin)
      const end = start + tabs.width
      return { start, end, rampEnd: end + ramps[index], topZ: tabs.topZ }
    })
    .sort((a, b) => a.start - b.start)
  return { origin, zones }
}

/**
 * Cuts all the way round a closed ring, metal to keep on its right: down along the ring by at
 * most one pass a lap, then one level lap at the bottom, over the tabs. Null when the tabs do
 * not fit.
 */
export function cutRing(
  ring: Ring,
  cut: RingCut,
  tabs: RingTabs | null
): RingPlan | null {
  const measured = measure(ring)
  const { along, length, wrap, pointAt } = measured
  const layout = tabs
    ? tabLayout(ring, measured, tabs, cut.bottomZ)
    : { origin: 0, zones: [] }
  if (!layout) return null
  const { origin, zones } = layout

  const nodes = [
    0,
    length,
    ...ring.map((_, index) => wrap(along[index] - origin)),
    ...zones.flatMap(({ start, end, rampEnd }) => [start, end, rampEnd]),
  ]
    .sort((a, b) => a - b)
    .filter((at, index, all) => !index || at - all[index - 1] > EPSILON)
  if (length - nodes[nodes.length - 1] < EPSILON)
    nodes[nodes.length - 1] = length
  /** The metal a tab keeps at a distance, just before and just after it. */
  const tabAt = (at: number, after: boolean) =>
    zones.reduce((height, { start, end, rampEnd, topZ }) => {
      const past = after ? at - EPSILON : at + EPSILON
      const inside = after ? at >= start - EPSILON : at > start + EPSILON
      if (!inside || past > rampEnd) return height
      const down = Math.max(0, at - end) / (rampEnd - end || 1)
      return Math.max(height, topZ - down * (topZ - cut.bottomZ))
    }, -Infinity)

  const first = pointAt(origin)
  const start: XYZ<"work"> = [first[0], first[1], cut.safeZ]
  const moves: ContourMove[] = []
  let current = start
  const go = (to: XYZ<"work">, feed: number | null) => {
    if (to.every((value, axis) => value === current[axis])) return
    if (feed === null) moves.push({ kind: "rapid", from: current, to })
    else {
      // However steep the way down, it never sinks faster than the plunge feed.
      const drop = current[2] - to[2]
      const travel = Math.hypot(to[0] - current[0], to[1] - current[1], drop)
      const limit = drop > 0 ? (cut.plungeFeed * travel) / drop : Infinity
      moves.push({
        kind: "line",
        from: current,
        to,
        feed: Math.min(feed, limit),
      })
    }
    current = to
  }
  const approachZ = Math.min(cut.safeZ, cut.topZ + APPROACH)
  go([first[0], first[1], approachZ], null)

  const passes = Math.max(
    1,
    Math.ceil((cut.topZ - cut.bottomZ) / cut.depthPerPass - EPSILON)
  )
  const pass = (cut.topZ - cut.bottomZ) / passes
  const passDepths = Array.from({ length: passes }, (_, index) =>
    index + 1 === passes ? cut.bottomZ : cut.topZ - pass * (index + 1)
  )
  const slow = Math.min(cut.cutFeed, cut.plungeFeed)
  const lap = (from: number, to: number, feed: number) => {
    for (let index = 0; index < nodes.length; index++) {
      const at = nodes[index]
      const base = from + ((to - from) * at) / length
      const [x, y] = at === 0 || at === length ? first : pointAt(origin + at)
      if (index) go([x, y, Math.max(base, tabAt(at, false))], feed)
      // Straight up onto a tab: the slope is only on the way back down.
      const up = Math.max(base, tabAt(at, true))
      if (up > current[2]) go([x, y, up], cut.plungeFeed)
    }
  }
  let depth = approachZ
  // The first lap only comes down to the stock: every later one then takes at most a pass.
  for (const [index, target] of [cut.topZ, ...passDepths].entries()) {
    // A short ring takes several laps to reach the depth of a pass without a steep descent.
    const laps = Math.ceil((depth - target) / (length * MAX_SLOPE) - EPSILON)
    const from = depth
    for (let turn = 1; turn <= Math.max(1, laps); turn++) {
      const to = turn >= laps ? target : from + ((target - from) * turn) / laps
      lap(depth, to, index > 1 ? cut.cutFeed : slow)
      depth = to
    }
  }
  const lastLap = moves.length
  lap(cut.bottomZ, cut.bottomZ, cut.cutFeed)
  go([current[0], current[1], cut.safeZ], null)
  return {
    start,
    moves,
    reachedZ: cut.bottomZ,
    passDepths,
    perimeter: length,
    tabs: zones,
    lastLap,
  }
}
