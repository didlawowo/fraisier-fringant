import type { Plate } from "../plate/plate"
import { stableJson } from "../pcb/operation-data"
import type { ProjectVersion } from "./versions"

/** One saved version and the variants that start from it. */
export type VersionTreeNode = {
  readonly version: ProjectVersion
  readonly children: readonly VersionTreeNode[]
}

/** A version in depth-first timeline order, with its place in the tree. */
export type VersionTimelineEntry = {
  readonly version: ProjectVersion
  readonly parentId: string | null
  readonly depth: number
  readonly index: number
}

/** How a plate differs between two snapshots. */
export type PlateDifferenceKind = "added" | "removed" | "changed" | "unchanged"

export type PlateDifference = {
  readonly plateId: string
  readonly name: string
  readonly kind: PlateDifferenceKind
  readonly before: Plate | null
  readonly after: Plate | null
}

/**
 * The content compared for a plate. A missing rack or bed setup and an explicit null are the same
 * value, as they are when a project is read back from disk.
 */
function plateContent(plate: Plate): string {
  const { setup } = plate
  return stableJson({
    ...plate,
    setup: {
      ...setup,
      toolRack: setup.toolRack ?? null,
      bedSetupId: setup.bedSetupId ?? null,
    },
  })
}

/** Whether two plates contain the same work, independently of object identity and key order. */
export function samePlate(left: Plate, right: Plate): boolean {
  return left === right || plateContent(left) === plateContent(right)
}

/**
 * Compares plates by id, not by their position. Reordering plates therefore is not a content
 * change, while a plate added, removed or edited is reported separately.
 */
export function comparePlates(
  before: readonly Plate[],
  after: readonly Plate[]
): readonly PlateDifference[] {
  const afterById = new Map(after.map((plate) => [plate.id, plate]))
  const beforeIds = new Set(before.map((plate) => plate.id))
  const differences: PlateDifference[] = before.map((plate) => {
    const next = afterById.get(plate.id)
    if (!next)
      return {
        plateId: plate.id,
        name: plate.name,
        kind: "removed",
        before: plate,
        after: null,
      }
    return {
      plateId: plate.id,
      name: next.name || plate.name,
      kind: samePlate(plate, next) ? "unchanged" : "changed",
      before: plate,
      after: next,
    }
  })
  for (const plate of after) {
    if (beforeIds.has(plate.id)) continue
    differences.push({
      plateId: plate.id,
      name: plate.name,
      kind: "added",
      before: null,
      after: plate,
    })
  }
  return differences
}

/** Only the plates that were added, removed or changed. */
export function changedPlates(
  before: readonly Plate[],
  after: readonly Plate[]
): readonly PlateDifference[] {
  return comparePlates(before, after).filter(
    (difference) => difference.kind !== "unchanged"
  )
}

/** The differences between two saved versions. */
export function versionDifferences(
  before: ProjectVersion,
  after: ProjectVersion
): readonly PlateDifference[] {
  return changedPlates(before.plates, after.plates)
}

type BuildNode = {
  readonly version: ProjectVersion
  readonly children: BuildNode[]
  readonly index: number
}

/**
 * Builds the version forest without assuming that a loaded project is acyclic or that every parent
 * still exists. A missing parent, a duplicate id or a cycle makes a node a root instead of losing
 * it or recursing forever. Children and roots are chronological, with input order breaking ties.
 */
export function buildVersionTree(
  versions: readonly ProjectVersion[]
): readonly VersionTreeNode[] {
  const nodes: BuildNode[] = versions.map((version, index) => ({
    version,
    children: [],
    index,
  }))
  const byId = new Map<string, BuildNode>()
  nodes.forEach((node) => {
    if (!byId.has(node.version.id)) byId.set(node.version.id, node)
  })
  const candidateParent = new Map<BuildNode, BuildNode | null>()
  nodes.forEach((node) => {
    const parentId = node.version.parentId
    const parent = parentId === null ? null : byId.get(parentId)
    candidateParent.set(
      node,
      byId.get(node.version.id) === node && parent && parent !== node
        ? parent
        : null
    )
  })
  const hasCycle = (node: BuildNode): boolean => {
    const seen = new Set<BuildNode>()
    let current: BuildNode | null = node
    while (current) {
      if (seen.has(current)) return true
      seen.add(current)
      current = candidateParent.get(current) ?? null
    }
    return false
  }
  const roots: BuildNode[] = []
  nodes.forEach((node) => {
    const parent = candidateParent.get(node) ?? null
    if (!parent || hasCycle(node)) {
      roots.push(node)
      return
    }
    parent.children.push(node)
  })
  const sortTree = (items: BuildNode[]): void => {
    items.sort(
      (left, right) =>
        left.version.createdAt - right.version.createdAt ||
        left.index - right.index
    )
    items.forEach((node) => sortTree(node.children))
  }
  sortTree(roots)
  return roots
}

/** Flattens a version forest in depth-first order for a timeline or a keyboard-navigable list. */
export function flattenVersionTree(
  roots: readonly VersionTreeNode[]
): readonly VersionTimelineEntry[] {
  const entries: VersionTimelineEntry[] = []
  const visit = (
    nodes: readonly VersionTreeNode[],
    depth: number,
    parentId: string | null
  ): void => {
    for (const node of nodes) {
      entries.push({
        version: node.version,
        parentId,
        depth,
        index: entries.length,
      })
      visit(node.children, depth + 1, node.version.id)
    }
  }
  visit(roots, 0, null)
  return entries
}

/** The timeline of a project's saved versions. */
export function versionTimeline(
  versions: readonly ProjectVersion[]
): readonly VersionTimelineEntry[] {
  return flattenVersionTree(buildVersionTree(versions))
}
