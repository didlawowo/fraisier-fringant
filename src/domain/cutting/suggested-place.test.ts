import { expect, test } from "vitest"
import { kitForPlate } from "../fixtures/catalog"
import { boxModel, fixtureInstance } from "../fixtures/definitions"
import { createOperation } from "../operations/operation"
import type { Operation } from "../operations/operation"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import type { Point3 } from "../primitives"
import { createHolder, createTool } from "../tools/tool"
import type { ContourSource } from "./source"
import { placeSearch } from "./suggested-place"

const base = createTool()
const tool = {
  ...base,
  diameter: 2,
  geometry: { ...base.geometry, assemblyGaugeLength: 30 },
  holder: {
    ...createHolder(),
    gaugeLength: 5,
    segments: [{ height: 5, upperDiameter: 8, lowerDiameter: 6 }],
  },
}

const clamp = (position: Point3) =>
  fixtureInstance({
    id: `clamp-${position[0]}`,
    name: "Clamp",
    kind: "clamp",
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: position,
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, 3),
  })

// The second clamp stands on the edge of the circle; the first holds the stock by its corner.
const source: ContourSource = {
  kind: "contour",
  shape: { kind: "circle", center: [50, 50], radius: 10 },
  keep: "inside",
  tool: 5,
  overcut: 0.1,
  depthPerPass: 3,
  safeHeight: 25,
  cutFeed: 450,
  plungeFeed: 100,
  spindleSpeed: 12000,
  tabs: { count: 3, width: 2, height: 0.5 },
  margin: 0.5,
}
const cut = createOperation("Circle", source, {
  id: "cut",
  tools: [{ local: 5, plate: 2 }],
})

function plateOf(
  fixtures: readonly ReturnType<typeof clamp>[],
  others: readonly Operation[] = []
): Plate {
  const setup = createPlateSetup({
    stock: {
      id: "stock",
      name: "Wood",
      material: "Wood",
      width: 100,
      depth: 100,
      height: 5,
      color: "#808080",
    },
    stockSource: "assigned",
    fixtures: [...fixtures],
  })
  return {
    ...createPlate(
      { ...setup, stockAnchor: [10, 20, 0], workOrigin: [10, 20, 5] },
      [cut, ...others]
    ),
    tools: [{ number: 2, toolId: tool.id }],
  }
}

function search(plate: Plate, cutter = tool) {
  const steps = placeSearch(plate, cut, [cutter], kitForPlate(plate), [plate])
  let checks = 0
  for (;;) {
    const step = steps.next()
    if (step.done) return { ...step.value, checks }
    checks++
  }
}

const centre = ({ place }: ReturnType<typeof search>) => {
  if (place?.shape.kind !== "circle") throw new Error("No place")
  return place.shape.center
}

const held = [clamp([15, 25, 5]), clamp([70, 70, 5])]

test("moves a contour off the clamp it stands on, no further than needed", () => {
  const found = search(plateOf(held))
  const [x, y] = centre(found)
  const away = Math.hypot(x - 50, y - 50)
  // At least the tool, which would pass over the clamp.
  expect(away).toBeGreaterThan(2)
  expect(away).toBeLessThan(30)
  expect(found.checks).toBeGreaterThan(0)
})

test("finds no place, without a check, for a stock that nothing clamps", () => {
  expect(search(plateOf([]))).toEqual({
    place: null,
    complete: true,
    checks: 0,
  })
})

const imported = (nc: string) =>
  createOperation(
    "Import",
    { kind: "file", nc, park: false },
    { id: "import", tools: [{ local: 1, plate: 2 }] }
  )

test("stays off what an imported program cuts", () => {
  // It takes everything but the strip at the left, where no circle was needed before.
  const nc =
    "G90 G21\nG0 X40 Y2 Z5\nG1 Z-1 F100\nG1 X98 Y2 F300\nG1 X98 Y98\nG1 X40 Y98\nG0 Z5"
  const [x] = centre(search(plateOf(held, [imported(nc)])))
  expect(x).toBeLessThanOrEqual(40 - 1 - 10 - 2)
})

test("suggests nothing when where an imported program cuts is unknown", () => {
  expect(search(plateOf(held, [imported("G90 G21\nM5")]))).toEqual({
    place: null,
    complete: false,
    unread: true,
    checks: 0,
  })
})

test("reads an imported program that names no tool by the one it is given", () => {
  const nc = "G90 G21\nG0 X2 Y90 Z5\nG1 Z-1 F100\nG1 X6 Y94 F300\nG0 Z5"
  const operation = createOperation(
    "Import",
    { kind: "file", nc, park: false },
    { id: "import", tools: [{ local: null, plate: null }] }
  )
  const plate = plateOf(held, [operation])
  expect(search(plate).unread).toBe(true)
  const given = {
    ...plate,
    tools: [...plate.tools, { number: null, toolId: tool.id }],
  }
  expect(search(given).place).not.toBeNull()
})

test("finds a place between two imported programs in opposite corners", () => {
  const square = (x: number, y: number) =>
    `G90 G21\nG0 X${x} Y${y} Z5\nG1 Z-1 F100\nG1 X${x + 4} Y${y + 4} F300\nG0 Z5`
  const programs = [imported(square(2, 90)), imported(square(92, 2))]
  expect(search(plateOf(held, programs)).place).not.toBeNull()
})

test("does not claim there is no room where an import may leave some", () => {
  const nc =
    "G90 G21\nG0 X1 Y1 Z5\nG1 Z-1 F100\nG1 X99 Y1 F300\nG1 X99 Y99\nG0 Z5"
  expect(search(plateOf(held, [imported(nc)]))).toMatchObject({
    place: null,
    complete: false,
  })
})

test("still finds a place for a tool whose flutes are too short", () => {
  const short = {
    ...tool,
    geometry: { ...tool.geometry, fluteLength: 3, shankDiameter: 6 },
  }
  const reference = search(plateOf(held))
  expect(search(plateOf(held), short).place?.shape).toEqual(
    reference.place?.shape
  )
})
