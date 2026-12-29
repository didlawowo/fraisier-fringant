import { describe, expect, test } from "vitest"
import type { BedObject, BedView } from "../fixtures/bed-objects"
import type { BedFindings, BedPiece } from "../fixtures/bed-pieces"
import { photoScrew, screwFixture } from "../fixtures/bed-screws"
import type { MachineCamera } from "../fixtures/fixture-kit"
import type { Stock } from "../stock/stock"
import { PHOTO_MATERIALS, photoCommands, photoPlace } from "./photo-plates"
import type { TakenPiece } from "./photo-plates"
import { createPlate, createPlateSetup } from "./plate"
import type { Plate } from "./plate"

const stock60x40: Stock = {
  id: "stock-60x40",
  name: "Aluminium",
  material: "aluminium",
  width: 60,
  depth: 40,
  height: 10,
  color: "#888888",
}

const stock20x20: Stock = {
  ...stock60x40,
  id: "stock-20x20",
  width: 20,
  depth: 20,
}

const area = { min: [0, 0], max: [100, 100] } as const
const columns = 100
const rows = 100
const cell = 1

const mosaic = {
  columns,
  rows,
  photo: new Int16Array(columns * rows).fill(-1),
  pixel: new Float32Array(columns * rows * 2),
}

const cells: number[] = []
for (let column = 20; column < 80; column += 1) {
  for (let row = 50; row < 90; row += 1) {
    cells.push(row * columns + column)
  }
}

const stockObject: BedObject = {
  kind: "stock",
  cells: Uint32Array.from(cells),
}

const camera: MachineCamera = {
  position: [-60, 0, 90],
  target: [50, 0, 0],
  fov: 45,
  aspect: 4 / 3,
}

const view: BedView = { mosaic, area, cell }

const found: BedFindings = {
  camera,
  photos: [],
  view,
  objects: [stockObject],
  openings: [],
  clamps: [],
}

function plateWithStock(stock: Stock, at: [number, number, number]): Plate {
  return createPlate({
    ...createPlateSetup({ stock, stockSource: "assigned" }),
    stockAnchor: at,
  })
}

function emptyPlate(at: [number, number, number]): Plate {
  return createPlate({
    ...createPlateSetup({ stock: null, stockSource: "unspecified" }),
    stockAnchor: at,
  })
}

describe("photoPlace", () => {
  test("has no place for a plate without material", () => {
    expect(photoPlace(emptyPlate([0, 0, 0]).setup, found)).toBeNull()
  })

  test("is where the bed photo shows a piece of the stock's size", () => {
    const place = photoPlace(plateWithStock(stock60x40, [0, 0, 0]).setup, found)
    expect(Math.abs(place![0] - 20)).toBeLessThanOrEqual(1.5)
    expect(Math.abs(place![1] - 10)).toBeLessThanOrEqual(1.5)
  })

  test("is null when the stock size does not match the photo", () => {
    const { setup } = plateWithStock(stock20x20, [0, 0, 0])
    expect(photoPlace(setup, found)).toBeNull()
  })
})

const photoPiece: BedPiece = {
  corner: [10, 20],
  width: 100,
  depth: 80,
  square: true,
  cropped: false,
  cutouts: [],
}

function takenPiece(patch: Partial<TakenPiece> = {}): TakenPiece {
  return {
    name: "Piece 1",
    piece: photoPiece,
    material: PHOTO_MATERIALS[0],
    width: 100,
    depth: 80,
    thickness: 5,
    ...patch,
  }
}

function addedPlate(piece: TakenPiece): Plate {
  const result = photoCommands(
    createPlateSetup({ stock: null, stockSource: "unspecified", fixtures: [] }),
    { added: [piece], moved: [], clamps: [], found: new Set() },
    "From the photo"
  )
  if (!result.ok) throw new Error(result.error)
  const command = result.value.find(({ type }) => type === "plates.add")
  if (command?.type !== "plates.add") throw new Error("No plate was added")
  return command.plates[0]
}

describe("stock from the photo", () => {
  test("uses the confirmed material and size around the photo's centre", () => {
    const plate = addedPlate(
      takenPiece({
        material: PHOTO_MATERIALS[1],
        width: 120,
        depth: 60,
        thickness: 7,
      })
    )
    expect(plate.setup.stock).toMatchObject({
      name: "Brass",
      material: "Metal",
      color: "#c9a24a",
      width: 120,
      depth: 60,
      height: 7,
    })
    expect(plate.setup.stockAnchor.slice(0, 2)).toEqual([0, 30])
    expect(plate.setup.workOrigin.slice(0, 2)).toEqual([0, 30])
  })

  test.each([
    ["left", { x: 0, y: 30, width: 20, depth: 20 }, { x: 0, width: 24 }],
    ["right", { x: 80, y: 30, width: 20, depth: 20 }, { x: 84, width: 24 }],
    ["front", { x: 30, y: 0, width: 20, depth: 20 }, { y: 0, depth: 23 }],
    ["back", { x: 30, y: 60, width: 20, depth: 20 }, { y: 63, depth: 23 }],
  ])("keeps a cut-out on the %s side of larger stock", (_, cutout, kept) => {
    const piece = { ...photoPiece, cutouts: [{ key: "piece-1", cutout }] }
    const { stock } = addedPlate(
      takenPiece({ piece, width: 108, depth: 86 })
    ).setup
    expect(stock?.cutouts?.[0]).toMatchObject(kept)
  })

  test("keeps a cut-out's distance to the centre away from the sides", () => {
    const cutout = { x: 20, y: 20, width: 20, depth: 20 }
    const piece = { ...photoPiece, cutouts: [{ key: "opening-0", cutout }] }
    const { stock } = addedPlate(
      takenPiece({ piece, width: 108, depth: 86 })
    ).setup
    expect(stock?.cutouts).toEqual([{ x: 24, y: 23, width: 20, depth: 20 }])
  })

  test("only moves a plate whose stock the photo shows elsewhere", () => {
    const plate = plateWithStock(stock60x40, [1, 2, 3])
    const result = photoCommands(
      plate.setup,
      {
        added: [],
        moved: [{ plate, place: [11, 22], piece: photoPiece }],
        clamps: [],
        found: new Set(),
      },
      "From the photo"
    )
    expect(result).toEqual({
      ok: true,
      value: [
        {
          type: "plate.moveItem",
          plateId: plate.id,
          item: { kind: "stock" },
          delta: [10, 20, 0],
        },
        { type: "plate.select", plateId: plate.id },
      ],
    })
  })

  test("puts a screw on the plate moved there once, unless its hole has one", () => {
    const plate = plateWithStock(stock60x40, [1, 2, 3])
    const screws = [photoScrew([5, 5], "Screw"), photoScrew([50, 5], "Screw")]
    plate.setup.fixtures.push(screwFixture([5, 5], "Known"))
    const moved = [{ plate, place: [1, 2] as const, piece: photoPiece }]
    const taken = { added: [], moved, clamps: [], screws, found: new Set("") }
    const result = photoCommands(plate.setup, taken, "From the photo")
    const added = result.ok
      ? result.value.flatMap((c) => (c.type === "fixture.add" ? c.fixture : []))
      : null
    expect(added).toEqual([screws[1]])
  })

  test("clips a cut-out to the confirmed stock", () => {
    const piece = takenPiece({
      piece: {
        ...photoPiece,
        cutouts: [
          {
            key: "opening-0",
            cutout: { x: 20, y: 20, width: 20, depth: 20 },
          },
        ],
      },
      width: 50,
      depth: 50,
    })
    expect(addedPlate(piece).setup.stock?.cutouts).toEqual([
      { x: 0, y: 5, width: 15, depth: 20 },
    ])
  })

  test("refuses a cut-out that disappears when the stock shrinks", () => {
    const result = photoCommands(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [],
      }),
      {
        added: [
          takenPiece({
            piece: {
              ...photoPiece,
              cutouts: [
                {
                  key: "opening-0",
                  cutout: { x: 0, y: 0, width: 10, depth: 10 },
                },
              ],
            },
            width: 20,
            depth: 20,
          }),
        ],
        moved: [],
        clamps: [],
        found: new Set(),
      },
      "From the photo"
    )
    expect(result).toEqual({
      ok: false,
      error: "A cut-out disappears when the stock is resized.",
    })
  })

  test("refuses cut-outs that leave no material", () => {
    const result = photoCommands(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [],
      }),
      {
        added: [
          takenPiece({
            piece: {
              ...photoPiece,
              cutouts: [
                {
                  key: "opening-0",
                  cutout: { x: 0, y: 0, width: 100, depth: 80 },
                },
              ],
            },
            width: 20,
            depth: 20,
          }),
        ],
        moved: [],
        clamps: [],
        found: new Set(),
      },
      "From the photo"
    )
    expect(result).toEqual({
      ok: false,
      error: "The cut-outs must leave some material.",
    })
  })

  test("a new plate gets a screw once, whichever plate of the bed has it", () => {
    const result = photoCommands(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [screwFixture([5, 5], "Known")],
      }),
      {
        added: [takenPiece()],
        moved: [],
        clamps: [],
        found: new Set<string>(),
        onBed: [screwFixture([15, 5], "On another plate")],
        screws: [
          photoScrew([5, 5], "Screw"),
          photoScrew([15, 5], "Screw"),
          photoScrew([50, 5], "Screw"),
        ],
      },
      "From the photo"
    )
    if (!result.ok) throw new Error(result.error)
    const command = result.value.find(({ type }) => type === "plates.add")
    if (command?.type !== "plates.add") throw new Error("No plate was added")
    const fixtures = command.plates[0].setup.fixtures.filter(
      ({ definition }) => definition.kind === "other"
    )

    expect(fixtures.map(({ position }) => position)).toEqual([
      [5, 5, 0],
      [50, 5, 0],
    ])
  })

  test("a screw turned off does not keep the photo's out", () => {
    const result = photoCommands(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [{ ...screwFixture([5, 5], "Off"), enabled: false }],
      }),
      {
        added: [takenPiece()],
        moved: [],
        clamps: [],
        found: new Set<string>(),
        screws: [photoScrew([5, 5], "Screw")],
      },
      "From the photo"
    )
    if (!result.ok) throw new Error(result.error)
    const command = result.value.find(({ type }) => type === "plates.add")
    if (command?.type !== "plates.add") throw new Error("No plate was added")
    const fixtures = command.plates[0].setup.fixtures

    expect(
      fixtures.some(
        (fixture) =>
          fixture.definition.kind === "other" &&
          fixture.enabled &&
          fixture.position[0] === 5 &&
          fixture.position[1] === 5 &&
          fixture.position[2] === 0
      )
    ).toBe(true)
  })
})
