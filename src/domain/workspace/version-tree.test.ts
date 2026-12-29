import { describe, expect, test } from "vitest"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate, PlateSetup } from "../plate/plate"
import type { Stock } from "../stock/stock"
import {
  currentBranch,
  movesOnBed,
  plateDifferences,
  versionBranches,
} from "./version-tree"
import type { PlateDifference, VersionBranch } from "./version-tree"
import type { ProjectVersion } from "./versions"

const stock: Stock = {
  id: "laiton",
  name: "Laiton",
  material: "Metal",
  width: 100,
  depth: 100,
  height: 3,
  color: "#cccccc",
}

function plate(id: string, name = id): Plate {
  return {
    ...createPlate(
      createPlateSetup({
        stock,
        stockSource: "assigned",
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

function avecSetup(base: Plate, changements: Partial<PlateSetup>): Plate {
  return {
    ...base,
    setup: { ...base.setup, ...changements },
  }
}

function avecPlate(base: Plate, changements: Partial<Plate>): Plate {
  return { ...base, ...changements }
}

function ids(branches: readonly VersionBranch[]): string[][] {
  return branches.map(({ versions }) => versions.map(({ id }) => id))
}

function difference(changes: PlateDifference["changes"]): PlateDifference {
  return { plate: plate("a"), index: 0, changes }
}

describe("versionBranches", () => {
  test("conserve une suite linéaire dans une seule branche", () => {
    const branches = versionBranches([
      version("a", null, [plate("a")], 1),
      version("b", "a", [plate("b")], 2),
      version("c", "b", [plate("c")], 3),
    ])

    expect(branches).toHaveLength(1)
    expect(branches[0].from).toBeNull()
    expect(ids(branches)).toEqual([["a", "b", "c"]])
  })

  test("prolonge la branche avec l’enfant le plus ancien et ouvre l’autre", () => {
    const parent = version("parent", null, [plate("parent")], 1)
    const branches = versionBranches([
      parent,
      version("ancien", "parent", [plate("ancien")], 2),
      version("nouveau", "parent", [plate("nouveau")], 3),
    ])

    expect(ids(branches)).toEqual([["parent", "ancien"], ["nouveau"]])
    expect(branches[0].from).toBeNull()
    expect(branches[1].from?.id).toBe("parent")

    const aDateEgale = versionBranches([
      parent,
      version("premier", "parent", [plate("premier")], 2),
      version("second", "parent", [plate("second")], 2),
    ])
    expect(ids(aDateEgale)).toEqual([["parent", "premier"], ["second"]])
    expect(aDateEgale[1].from?.id).toBe("parent")
  })

  test("ouvre une branche sans parent lorsque le parent est absent", () => {
    const branches = versionBranches([
      version("orpheline", "absente", [plate("orpheline")], 1),
    ])

    expect(ids(branches)).toEqual([["orpheline"]])
    expect(branches[0].from).toBeNull()
  })

  test("interrompt un cycle sans perdre ni dupliquer de version", () => {
    const versions = [
      version("a", "b", [plate("a")], 1),
      version("b", "a", [plate("b")], 1),
      version("c", "a", [plate("c")], 1),
    ]
    const branches = versionBranches(versions)
    const presentes = branches.flatMap(({ versions: branche }) =>
      branche.map(({ id }) => id)
    )

    expect(presentes).toHaveLength(versions.length)
    expect(new Set(presentes).size).toBe(versions.length)
    expect([...presentes].sort()).toEqual(["a", "b", "c"])
  })
})

describe("currentBranch", () => {
  test("choisit la branche courante, puis la plus récente sans version courante", () => {
    const branches = versionBranches([
      version("a", null, [plate("a")], 1),
      version("b", "a", [plate("b")], 2),
      version("c", null, [plate("c")], 3),
    ])

    expect(currentBranch(branches, "a")).toBe(branches[0])
    expect(currentBranch(branches, null)).toBe(branches[1])
    expect(currentBranch([], null)).toBeNull()
  })
})

describe("plateDifferences", () => {
  test("ignore une copie identique et signale les ajouts et retraits", () => {
    const originale = plate("a")
    const copie = structuredClone(originale)

    expect(plateDifferences([originale], [copie])).toEqual([])
    expect(
      plateDifferences([], [originale]).map(({ changes }) => changes)
    ).toEqual([["added"]])
    expect(
      plateDifferences([originale], []).map(({ changes }) => changes)
    ).toEqual([["removed"]])
  })

  test.each([
    {
      nom: "name",
      attendu: "name",
      modifier: (base: Plate) => avecPlate(base, { name: "autre" }),
    },
    {
      nom: "material",
      attendu: "material",
      modifier: (base: Plate) =>
        avecSetup(base, {
          stock: { ...stock, height: 2 },
        }),
    },
    {
      nom: "cutouts",
      attendu: "cutouts",
      modifier: (base: Plate) =>
        avecSetup(base, {
          stock: { ...stock, cutouts: [{ x: 1, y: 1, width: 5, depth: 5 }] },
        }),
    },
    {
      nom: "position stockAnchor",
      attendu: "position",
      modifier: (base: Plate) => avecSetup(base, { stockAnchor: [1, 2, 3] }),
    },
    {
      nom: "position stockTurn",
      attendu: "position",
      modifier: (base: Plate) => avecSetup(base, { stockTurn: 1 }),
    },
    {
      nom: "origin",
      attendu: "origin",
      modifier: (base: Plate) => avecSetup(base, { workOrigin: [9, 9, 9] }),
    },
    {
      nom: "fixtures",
      attendu: "fixtures",
      modifier: (base: Plate) =>
        avecSetup(base, {
          fixtures: [
            {
              id: "bride",
              definition: {
                id: "bride",
                name: "Bride",
                kind: "clamp",
                color: "#cccccc",
                defaultEnabled: true,
                defaultPosition: [0, 0, 0],
                defaultRotation: [0, 0, 0],
                model: null,
              },
              enabled: true,
              position: [0, 0, 0],
              rotation: [0, 0, 0],
            },
          ],
        }),
    },
    {
      nom: "operations groups",
      attendu: "operations",
      modifier: (base: Plate) =>
        avecPlate(base, {
          groups: [{ id: "groupe", name: "Groupe", sectionIds: [] }],
        }),
    },
    {
      nom: "surveys",
      attendu: "surveys",
      modifier: (base: Plate) =>
        avecPlate(base, {
          surveys: [
            {
              run: "releve",
              device: null,
              source: "simulator",
              started: 1,
              outcome: "completed",
              fault: null,
              groups: [],
            },
          ],
        }),
    },
  ])("signale seulement $nom", ({ attendu, modifier }) => {
    const base = plate("a")
    const differences = plateDifferences([base], [modifier(base)])

    expect(differences.map(({ changes }) => changes)).toEqual([[attendu]])
  })

  test.each(["toolRack", "deviceId"])(
    "ignore le seul changement de setup.%s",
    (champ) => {
      const base = plate("a")
      const modifiee = avecSetup(base, { [champ]: "autre" })

      expect(plateDifferences([base], [modifiee])).toEqual([])
    }
  )
})

describe("movesOnBed", () => {
  test.each([
    { changes: ["position"], attendu: true },
    { changes: ["fixtures"], attendu: true },
    { changes: ["added"], attendu: true },
    { changes: ["removed"], attendu: true },
    { changes: ["name"], attendu: false },
    { changes: ["origin"], attendu: false },
    { changes: ["material"], attendu: false },
    { changes: ["surveys"], attendu: false },
  ] as const)(
    "bouge sur le plateau pour $changes: $attendu",
    ({ changes, attendu }) => {
      expect(movesOnBed([difference(changes)])).toBe(attendu)
    }
  )
})
