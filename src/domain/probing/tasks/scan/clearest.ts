/**
 * The point of a grid with the most room: `gap` tells how much a point has, or null where it is
 * refused, and is given the best so far, which it may give up below. The first of equals wins.
 */
export function clearest(
  xs: readonly number[],
  ys: readonly number[],
  gap: (point: readonly [number, number], best: number) => number | null,
  atLeast = -Infinity
): { point: [number, number]; gap: number } | null {
  let found: { point: [number, number]; gap: number } | null = null
  for (const x of xs)
    for (const y of ys) {
      const best = found?.gap ?? atLeast
      const room = gap([x, y], best)
      if (room !== null && room > best) found = { point: [x, y], gap: room }
    }
  return found
}

/** Whole steps from `from` to `to`, both ends included when they fall on one. */
export function steps(from: number, to: number, step = 1): number[] {
  const count = Math.floor((to - from) / step + 1e-9) + 1
  return Array.from({ length: Math.max(0, count) }, (_, i) => from + i * step)
}
