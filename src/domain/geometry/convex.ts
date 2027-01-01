import type { Vec2 } from "./frame"

/** The lines two convex outlines may be told apart along: across and along each of their sides. */
function axesOf(outline: readonly Vec2[]): Vec2[] {
  return outline.flatMap(([x, y], index): Vec2[] => {
    const next = outline[(index + 1) % outline.length]
    const [dx, dy] = [next[0] - x, next[1] - y]
    const length = Math.hypot(dx, dy)
    if (!length) return []
    return [
      [dx / length, dy / length],
      [-dy / length, dx / length],
    ]
  })
}

/**
 * How far apart two convex outlines are, each its corners in order around it (one for a point,
 * two for a stretch): the widest gap between them along one of their sides, negative by how much
 * they overlap. Off a corner the true distance is longer, so it never says apart what is not.
 */
export function gapBetween(a: readonly Vec2[], b: readonly Vec2[]): number {
  return [...axesOf(a), ...axesOf(b)].reduce((widest, [x, y]) => {
    const along = (outline: readonly Vec2[]) =>
      outline.map((point) => point[0] * x + point[1] * y)
    const [inA, inB] = [along(a), along(b)]
    return Math.max(
      widest,
      Math.min(...inA) - Math.max(...inB),
      Math.min(...inB) - Math.max(...inA)
    )
  }, -Infinity)
}

/** The convex hull of points, counter-clockwise: Andrew's monotone chain. */
export function convexHull(points: readonly Vec2[]): Vec2[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (run: readonly Vec2[]) => {
    const chain: Vec2[] = []
    for (const point of run) {
      while (chain.length >= 2) {
        const [a, b] = [chain[chain.length - 2], chain[chain.length - 1]]
        const turn =
          (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0])
        if (turn > 0) break
        chain.pop()
      }
      chain.push(point)
    }
    chain.pop()
    return chain
  }
  return [...half(sorted), ...half(sorted.reverse())]
}
