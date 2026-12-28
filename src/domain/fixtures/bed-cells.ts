/** The size of a view from above, in cells. */
export type Grid = { readonly columns: number; readonly rows: number }

/** The mask's cells gathered by touching sides, each group in the order the cells are met. */
export function components(
  mask: Uint8Array,
  { columns, rows }: Grid
): Uint32Array[] {
  const seen = new Uint8Array(mask.length)
  const groups: Uint32Array[] = []
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue
    const group = [start]
    seen[start] = 1
    // The group grows as it is gone through: each cell met brings its neighbours.
    for (const cell of group) {
      const column = cell % columns
      const row = Math.floor(cell / columns)
      const beside = [
        column > 0 ? cell - 1 : -1,
        column < columns - 1 ? cell + 1 : -1,
        row > 0 ? cell - columns : -1,
        row < rows - 1 ? cell + columns : -1,
      ]
      for (const other of beside) {
        if (other < 0 || !mask[other] || seen[other]) continue
        seen[other] = 1
        group.push(other)
      }
    }
    groups.push(Uint32Array.from(group))
  }
  return groups
}
