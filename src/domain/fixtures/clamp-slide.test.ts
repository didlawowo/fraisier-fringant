import { describe, expect, test } from "vitest"
import { DEFAULT_KIT } from "@/domain/fixtures/catalog"
import {
  bedScrewHoles,
  freeScrewHoles,
  screwFixture,
} from "@/domain/fixtures/bed-screws"
import {
  clampSlot,
  moveClamp,
  screwOfClamp,
  turnClamp,
} from "@/domain/fixtures/clamp-slide"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { Z1TopClamp } from "@/domain/fixtures/makera-z1/top-clamp"
import type { Vec2 } from "@/domain/geometry/frame"
import type { StockCutout } from "@/domain/stock/stock"
import type { Plate } from "@/domain/plate/plate"
import { stockStops } from "@/domain/plate/stock-stops"

const sensor = {
  min: [100, 100, 0] as [number, number, number],
  max: [120, 120, 10] as [number, number, number],
}

function kitWithHoles(holes: readonly Vec2[]) {
  return {
    ...DEFAULT_KIT,
    screwHoles: () => holes,
    toolSensor: sensor,
  }
}

function clampAt(x: number, y: number): FixtureInstance {
  return {
    ...fixtureInstance(new Z1TopClamp().definition()),
    position: [x, y, 0],
  }
}

function plateWith(
  fixtures: FixtureInstance[] = [],
  cutouts: StockCutout[] = []
): Plate {
  return {
    id: "plate",
    name: "Plate",
    setup: {
      stock: {
        width: 100,
        depth: 80,
        height: 10,
        cutouts,
      },
      stockAnchor: [200, 200, 0],
      stockTurn: 0,
      fixtures,
    },
  } as Plate
}

function distancesToEnds(
  instance: FixtureInstance,
  hole: Vec2
): readonly [number, number] {
  const slot = clampSlot(instance)
  if (!slot) throw new Error("The clamp must have a slot")
  return [
    Math.hypot(hole[0] - slot[0][0], hole[1] - slot[0][1]),
    Math.hypot(hole[0] - slot[1][0], hole[1] - slot[1][1]),
  ]
}

describe("bedScrewHoles", () => {
  test("removes holes too close to the tool sensor and keeps one of each hole", () => {
    const tooClose: Vec2 = [91, 100]
    const farEnough: Vec2 = [89, 100]
    const kit = kitWithHoles([tooClose, farEnough, farEnough])

    const holes = bedScrewHoles(kit, [])

    expect(holes).toHaveLength(1)
    expect(holes[0]).toEqual(farEnough)
  })
})

describe("freeScrewHoles", () => {
  test("keeps holes in a plate cutout but removes holes under its stock", () => {
    const underStock: Vec2 = [220, 220]
    const inCutout: Vec2 = [250, 240]
    const kit = kitWithHoles([underStock, inCutout])
    const plate = plateWith([], [{ x: 40, y: 30, width: 20, depth: 20 }])

    const holes = freeScrewHoles(kit, [plate])

    expect(holes).toHaveLength(1)
    expect(holes[0]).toEqual(inCutout)
  })

  test("removes the clamp screw hole and holes under its body unless it is moving", () => {
    const screwHole: Vec2 = [0, 0]
    const underBody: Vec2 = [0, 8]
    const freeHole: Vec2 = [40, 0]
    const clamp = clampAt(0, 0)
    const kit = kitWithHoles([screwHole, underBody, freeHole])
    const plate = plateWith([clamp])

    const occupied = freeScrewHoles(kit, [plate])
    const moving = freeScrewHoles(kit, [plate], clamp.id)

    expect(occupied).toEqual([freeHole])
    expect(moving).toEqual(expect.arrayContaining([screwHole, underBody]))
    expect(moving).toContainEqual(freeHole)
  })

  test("removes only the hole taken by a manually placed screw", () => {
    const taken: Vec2 = [0, 0]
    const other: Vec2 = [40, 0]
    const kit = kitWithHoles([taken, other])
    const screw = screwFixture(taken, "Screw")
    const plate = plateWith([screw])

    const holes = freeScrewHoles(kit, [plate])

    expect(holes).toEqual([other])
  })
})

describe("screwFixture", () => {
  test("places a screw exactly on its hole and makes it a stock stop", () => {
    const hole: Vec2 = [12, 34]
    const screw = screwFixture(hole, "Screw")

    expect(screw.position).toEqual([12, 34, 0])
    expect(screw.heightUnknown).toBe(true)
    expect(screw).not.toHaveProperty("fromPhoto")
    expect(stockStops([screw])).toHaveLength(1)
    expect(stockStops([screw])[0].center).toEqual(hole)
  })
})

describe("screwOfClamp", () => {
  test("chooses the nearest hole under the slot and rejects other mounts", () => {
    const clamp = clampAt(0, 0)
    const nearMiddle: Vec2 = [2, 0]
    const holes: Vec2[] = [[-20, 0], nearMiddle]

    expect(screwOfClamp(clamp, holes)).toEqual(nearMiddle)
    expect(screwOfClamp(clamp, [[0, 10]])).toBeNull()
    expect(screwOfClamp(screwFixture([0, 0], "Screw"), [[0, 0]])).toBeNull()
  })
})

describe("moveClamp", () => {
  test("keeps a pulled clamp screw centred across its slot and stops at an end", () => {
    const hole: Vec2 = [0, 0]
    const clamp = clampAt(0, 0)

    const sideways = moveClamp(clamp, [0, 10], [hole], [])
    const atEnd = moveClamp(clamp, [33, 0], [hole], [[40, 0]])

    expect(sideways.position).toEqual([0, 0, 0])
    expect(sideways.hole).toEqual(hole)
    expect(atEnd.position).toEqual([23, 0, 0])
    expect(atEnd.hole).toEqual(hole)
  })

  test("takes the nearest free hole only when pulled well past an end", () => {
    const current: Vec2 = [0, 0]
    const nearestFree: Vec2 = [40, 0]
    const otherFree: Vec2 = [80, 0]
    const clamp = clampAt(0, 0)

    const moved = moveClamp(clamp, [55, 0], [current], [otherFree, nearestFree])
    const withoutFreeHole = moveClamp(clamp, [60, 0], [current], [])

    expect(moved.hole).toEqual(nearestFree)
    expect(moved.position).toEqual([55, 0, 0])
    expect(withoutFreeHole.hole).toEqual(current)
    expect(withoutFreeHole.position).toEqual([23, 0, 0])
  })

  test("takes a free hole on its side when pulled well away sideways", () => {
    const hole: Vec2 = [0, 0]
    const beside: Vec2 = [0, 25]
    const clamp = clampAt(0, 0)

    const near = moveClamp(clamp, [0, 14], [hole], [beside])
    const away = moveClamp(clamp, [0, 20], [hole], [beside])

    expect(near).toEqual({ position: [0, 0, 0], hole })
    expect(away).toEqual({ position: [0, 25, 0], hole: beside })
  })

  test("does not move a locked clamp or for a NaN target and preserves height", () => {
    const hole: Vec2 = [0, 0]
    const clamp = {
      ...clampAt(0, 0),
      locked: true,
      position: [0, 0, 5] as [number, number, number],
    }

    const locked = moveClamp(clamp, [40, 0], [hole], [[40, 0]])
    const nanTarget = moveClamp(
      { ...clamp, locked: false },
      [Number.NaN, 40],
      [hole],
      [[40, 0]]
    )

    expect(locked.position).toEqual(clamp.position)
    expect(locked.hole).toEqual(hole)
    expect(nanTarget.position).toEqual(clamp.position)
    expect(nanTarget.hole).toEqual(hole)
    const slid = moveClamp({ ...clamp, locked: false }, [10, 0], [hole], [])
    expect(slid.position).toEqual([10, 0, 5])
  })

  test("moves a clamp without a screw exactly to the requested position", () => {
    const clamp = {
      ...clampAt(0, 0),
      position: [0, 0, 5] as [number, number, number],
    }

    const moved = moveClamp(clamp, [40, 30], [[0, 60]], [[40, 0]])

    expect(moved.position).toEqual([40, 30, 5])
    expect(moved.hole).toBeNull()
  })
})

describe("turnClamp", () => {
  test("turns around the screw without moving it in the slot", () => {
    const hole: Vec2 = [10, 0]
    const clamp = clampAt(0, 0)
    const before = distancesToEnds(clamp, hole)

    const turned = turnClamp(clamp, 90, hole)
    const turnedInstance = { ...clamp, ...turned }
    const after = distancesToEnds(turnedInstance, hole)

    expect(turned.rotation[2]).toBe(90)
    expect(after[0]).toBeCloseTo(before[0])
    expect(after[1]).toBeCloseTo(before[1])
    expect(after[0] + after[1]).toBeCloseTo(before[0] + before[1])
  })

  test("does not turn a locked clamp or for a NaN angle", () => {
    const hole: Vec2 = [10, 0]
    const clamp = { ...clampAt(0, 0), locked: true }

    const locked = turnClamp(clamp, 90, hole)
    const nanAngle = turnClamp({ ...clamp, locked: false }, Number.NaN, hole)

    expect(locked).toEqual({
      position: clamp.position,
      rotation: clamp.rotation,
    })
    expect(turnClamp({ ...clamp, locked: false }, 90, [Number.NaN, 0])).toEqual(
      { position: clamp.position, rotation: clamp.rotation }
    )
    expect(nanAngle).toEqual({
      position: clamp.position,
      rotation: clamp.rotation,
    })
  })
})
