import type { Plate, PlateSetup } from "../plate/plate"
import { stableJson } from "../pcb/operation-data"
import type { ProjectVersion } from "./versions"

/** Versions that follow one another: a version's first child goes on with its branch. */
export type VersionBranch = {
  /** The version the branch leaves from; null when it starts the work, or its start is gone. */
  readonly from: ProjectVersion | null
  /** Oldest first. */
  readonly versions: readonly ProjectVersion[]
}

/**
 * The versions sorted into branches, each version in exactly one: the first child made goes on
 * with its parent's branch, every later one opens its own. A missing parent opens a branch too, and
 * a loop of parents, as only a damaged file holds, is cut at its oldest version.
 */
export function versionBranches(
  versions: readonly ProjectVersion[]
): readonly VersionBranch[] {
  const dated = versions
    .map((version, index) => ({ version, index }))
    .sort(
      (left, right) =>
        left.version.createdAt - right.version.createdAt ||
        left.index - right.index
    )
    .map(({ version }) => version)
  const byId = new Map(dated.map((version) => [version.id, version]))
  const parents = new Map<ProjectVersion, ProjectVersion>()
  for (const version of dated) {
    const parent = version.parentId === null ? null : byId.get(version.parentId)
    if (parent) parents.set(version, parent)
  }
  for (const version of dated) {
    const passed = new Set<ProjectVersion>()
    let above = parents.get(version)
    while (above && above !== version && !passed.has(above)) {
      passed.add(above)
      above = parents.get(above)
    }
    if (above === version) parents.delete(version)
  }
  const children = new Map<ProjectVersion, ProjectVersion[]>()
  for (const [version, parent] of parents)
    children.set(parent, [...(children.get(parent) ?? []), version])

  const place = new Map(dated.map((version, index) => [version, index]))
  const branches: VersionBranch[] = []
  const waiting = dated
    .filter((version) => !parents.has(version))
    .map((start) => ({ from: null as ProjectVersion | null, start }))
    .reverse()
  for (let next = waiting.pop(); next; next = waiting.pop()) {
    const line: ProjectVersion[] = []
    const opened: { from: ProjectVersion; start: ProjectVersion }[] = []
    let at: ProjectVersion | undefined = next.start
    while (at) {
      line.push(at)
      const following: readonly ProjectVersion[] = children.get(at) ?? []
      for (const start of following.slice(1)) opened.push({ from: at, start })
      at = following.at(0)
    }
    line.sort((left, right) => (place.get(left) ?? 0) - (place.get(right) ?? 0))
    branches.push({ from: next.from, versions: line })
    waiting.push(...opened.reverse())
  }
  return branches
}

/** The branch the work is on: the current version's, or the last one added to without any. */
export function currentBranch(
  branches: readonly VersionBranch[],
  currentVersionId: string | null
): VersionBranch | null {
  const held = branches.find(({ versions }) =>
    versions.some(({ id }) => id === currentVersionId)
  )
  if (held) return held
  const latest = ({ versions }: VersionBranch) =>
    versions[versions.length - 1].createdAt
  return branches.reduce<VersionBranch | null>(
    (best, branch) => (best && latest(best) >= latest(branch) ? best : branch),
    null
  )
}

/** What can differ in a plate, in the order it is told. */
export const PLATE_CHANGES = [
  "added",
  "removed",
  "name",
  "material",
  "cutouts",
  "position",
  "origin",
  "fixtures",
  "operations",
  "surveys",
  "other",
] as const
export type PlateChange = (typeof PLATE_CHANGES)[number]

export type PlateDifference = {
  /** The plate as the work shows it, or as the version kept it once removed. */
  readonly plate: Plate
  /** Its place among its plates, which names it while it has no name. */
  readonly index: number
  readonly changes: readonly PlateChange[]
}

/** The same content, whatever the order of its fields; absent and null are one. */
const same = (left: unknown, right: unknown) =>
  left === right || stableJson(left ?? null) === stableJson(right ?? null)

/** No cut-out is an absent or an empty list. */
const cutoutsOf = ({ stock }: PlateSetup) => stock?.cutouts ?? []

function materialOf({ stock, stockSource }: PlateSetup) {
  if (!stock) return { stock, stockSource }
  return { stock: { ...stock, cutouts: null }, stockSource }
}

/**
 * What the work changed of a plate since a version. The device's own data (its id, anchors and
 * rack) is left out: a version's plates follow the device as it is now. So are notices.
 */
function changesOf(kept: Plate, shown: Plate): PlateChange[] {
  if (kept === shown) return []
  const [was, is] = [kept.setup, shown.setup]
  const alike: Record<Exclude<PlateChange, "added" | "removed">, boolean> = {
    name: kept.name === shown.name,
    material: same(materialOf(was), materialOf(is)),
    cutouts: same(cutoutsOf(was), cutoutsOf(is)),
    position:
      same(was.stockAnchor, is.stockAnchor) &&
      (was.stockTurn ?? 0) === (is.stockTurn ?? 0),
    origin: same(was.workOrigin, is.workOrigin),
    fixtures: same(was.fixtures, is.fixtures),
    operations:
      same(kept.operations, shown.operations) &&
      same(kept.tools, shown.tools) &&
      same(kept.groups, shown.groups),
    surveys: same(kept.surveys ?? [], shown.surveys ?? []),
    other: same(was.assists, is.assists) && same(was.bedSetupId, is.bedSetupId),
  }
  return PLATE_CHANGES.filter(
    (change) => change !== "added" && change !== "removed" && !alike[change]
  )
}

/** What changed from a version's plates to the work shown, plate by plate, by their ids. */
export function plateDifferences(
  kept: readonly Plate[],
  shown: readonly Plate[]
): readonly PlateDifference[] {
  const before = new Map(kept.map((plate) => [plate.id, plate]))
  const after = new Set(shown.map(({ id }) => id))
  const differences = shown.map((plate, index): PlateDifference => {
    const was = before.get(plate.id)
    return { plate, index, changes: was ? changesOf(was, plate) : ["added"] }
  })
  kept.forEach((plate, index) => {
    if (!after.has(plate.id))
      differences.push({ plate, index, changes: ["removed"] })
  })
  return differences.filter(({ changes }) => changes.length > 0)
}

/** Whether taking a version back puts a plate or what holds it elsewhere than the work has it. */
export const movesOnBed = (differences: readonly PlateDifference[]) =>
  differences.some(({ changes }) =>
    changes.some((change) =>
      ["added", "removed", "position", "fixtures"].includes(change)
    )
  )
