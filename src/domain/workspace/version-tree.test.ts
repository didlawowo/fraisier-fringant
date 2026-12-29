import { describe, expect, test } from "vitest"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import {
  buildVersionTree,
  comparePlates,
  changedPlates,
  versionTimeline,
} from "./version-tree"
import type { ProjectVersion } from "./versions"

function plate(id: string, name = id): Plate {
  return {
    ...createPlate(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [],
      })
    ),
    id,
    name,
  }
}

function version(
  id: string,
  parentId: string | null,
  plates: readonly Plate[] = [plate("a")],
  createdAt = 1
): ProjectVersion {
  return { id, name: id, parentId, plates, createdAt }
}

describe("version tree", () => {
  test("keeps branches and puts the timeline in depth-first order", () => {
    const roots = buildVersionTree([
      version("root", null),
      version("second", "root", [plate("b")], 2),
      version("first", "root", [plate("c")], 1),
      version("leaf", "first", [plate("d")], 3),
      version("other", null, [plate("e")], 4),
    ])
    expect(roots.map((node) => node.version.id)).toEqual(["root", "other"])
    expect(roots[0].children.map((node) => node.version.id)).toEqual([
      "first",
      "second",
    ])
    expect(
      versionTimeline([
        version("root", null),
        version("second", "root", [plate("b")], 2),
        version("first", "root", [plate("c")], 1),
        version("leaf", "first", [plate("d")], 3),
      ]).map((entry) => [entry.version.id, entry.depth])
    ).toEqual([
      ["root", 0],
      ["first", 1],
      ["leaf", 2],
      ["second", 1],
    ])
  })

  test("does not lose versions with missing parents, duplicate ids or cycles", () => {
    const timeline = versionTimeline([
      version("a", "b"),
      version("b", "a"),
      version("orphan", "missing"),
      version("a", null),
    ])
    expect(timeline).toHaveLength(4)
    expect(new Set(timeline.map((entry) => entry.version.id)).size).toBe(3)
    expect(timeline.every((entry) => entry.depth === 0)).toBe(true)
  })
})

describe("plate differences", () => {
  test("compares by plate id and reports each kind of change", () => {
    const first = plate("a", "First")
    const second = plate("b", "Second")
    const renamed = { ...first, name: "Renamed" }
    const differences = comparePlates(
      [first, second],
      [renamed, plate("c", "Third")]
    )
    expect(differences.map(({ plateId, kind }) => [plateId, kind])).toEqual([
      ["a", "changed"],
      ["b", "removed"],
      ["c", "added"],
    ])
    expect(changedPlates([first], [first])).toEqual([])
  })

  test("ignores reordering and equivalent null setup fields", () => {
    const first = plate("a")
    const reordered = { ...first, setup: { ...first.setup, toolRack: null } }
    expect(comparePlates([first, plate("b")], [plate("b"), reordered])).toEqual(
      [
        expect.objectContaining({ plateId: "a", kind: "unchanged" }),
        expect.objectContaining({ plateId: "b", kind: "unchanged" }),
      ]
    )
  })
})
