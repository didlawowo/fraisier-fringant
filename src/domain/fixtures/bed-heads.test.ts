import { describe, expect, test } from "vitest"
import { DEFAULT_KIT } from "@/domain/fixtures/catalog"
import { bedHoles, photographedHoles } from "@/domain/fixtures/bed-heads"
import type { HeadView } from "@/domain/fixtures/bed-heads"
import {
  hasScrewAt,
  holesToSearch,
  photoScrew,
  mayHoldScrew,
  openHoles,
  countsAsScrew,
  screwFixture,
  screwObstacles,
} from "@/domain/fixtures/bed-screws"
import { clampSlot } from "@/domain/fixtures/clamp-slide"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { Z1TopClamp } from "@/domain/fixtures/makera-z1/top-clamp"
import { bedMosaic } from "@/domain/fixtures/bed-photo"
import type { PhotoPixels } from "@/domain/fixtures/bed-photo"
import type { BedObject, BedView } from "@/domain/fixtures/bed-objects"
import type { BedObstacle } from "@/domain/fixtures/bed-obstacles"
import type { Vec2 } from "@/domain/geometry/frame"
import type { Plate } from "@/domain/plate/plate"
import type { StockCutout } from "@/domain/stock/stock"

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
      stock: { width: 100, depth: 80, height: 10, cutouts },
      stockAnchor: [200, 200, 0],
      stockTurn: 0,
      fixtures,
    },
  } as Plate
}

type Disc = (x: number, y: number, radius: number, grey: number) => void

// Drawn at four pixels per millimetre; `headView` moves a point 0.5 mm per mm of its height.
function makePhoto(
  draw: (disc: Disc, photo: PhotoPixels) => void = () => {}
): PhotoPixels {
  const data = new Uint8ClampedArray(400 * 400 * 4)
  for (let at = 0; at < data.length; at += 4) {
    data[at] = data[at + 1] = data[at + 2] = 60
    data[at + 3] = 255
  }
  const photo = { width: 400, height: 400, data }
  const disc: Disc = (x, y, radius, grey) => {
    const centreX = x * 4
    const centreY = y * 4
    const reach = radius * 4
    for (let row = 0; row < 400; row++)
      for (let column = 0; column < 400; column++) {
        if (Math.hypot(column + 0.5 - centreX, row + 0.5 - centreY) > reach)
          continue
        const at = (row * 400 + column) * 4
        data[at] = data[at + 1] = data[at + 2] = grey
      }
  }
  draw(disc, photo)
  return photo
}

function headView(photo: PhotoPixels): HeadView {
  return {
    photo,
    pixelOf: ([x, y], z) => [x * 4 + z * 2, y * 4],
  }
}

const headPhoto = makePhoto((disc) => disc(58, 50, 4.5, 170))
const emptyPhoto = makePhoto((disc) => {
  disc(50, 50, 2.8, 15)
  disc(50, 50, 1, 200)
})
const widePhoto = makePhoto((disc) => disc(50, 50, 20, 170))
const besidePhoto = makePhoto((disc, photo) => {
  disc(58, 50, 4.5, 170)
  for (let row = 0; row < 400; row++)
    for (let column = 61 * 4; column < 400; column++) {
      const at = (row * 400 + column) * 4
      photo.data[at] = photo.data[at + 1] = photo.data[at + 2] = 170
    }
})

describe("bedHoles", () => {
  test("tells a head from an empty hole", () => {
    const [head] = bedHoles([headView(headPhoto)], [[50, 50]])
    const [empty] = bedHoles([headView(emptyPhoto)], [[50, 50]])

    expect(head).toEqual({ at: [50, 50], head: true, hidden: false })
    expect(empty).toEqual({ at: [50, 50], head: false, hidden: false })
  })

  test("a surface wider than a head is none", () => {
    const [hole] = bedHoles([headView(widePhoto)], [[50, 50]])

    expect(hole.head).toBe(false)
  })

  test("a head a bright piece touches on one side is still one", () => {
    const [hole] = bedHoles([headView(besidePhoto)], [[50, 50]])

    expect(hole.head).toBe(true)
  })

  test("one photo showing the head is enough", () => {
    const [hole] = bedHoles(
      [headView(emptyPhoto), headView(headPhoto)],
      [[50, 50]]
    )

    expect(hole.head).toBe(true)
  })

  test("an empty hole with something in front of it is hidden, a head is not", () => {
    const [empty] = bedHoles([headView(emptyPhoto)], [[50, 50]], () => true)
    const [head] = bedHoles([headView(headPhoto)], [[50, 50]], () => true)

    expect(empty.hidden).toBe(true)
    expect(head.hidden).toBe(false)
  })

  test("a hole whose head would be partly out of the photo is hidden, unless another photo shows it whole", () => {
    const [left] = bedHoles([headView(emptyPhoto)], [[2, 50]])
    const [right] = bedHoles([headView(emptyPhoto)], [[92, 50]])
    const shifted: HeadView = {
      photo: emptyPhoto,
      pixelOf: ([x, y]) => [(x - 40) * 4, y * 4],
    }
    const [shown] = bedHoles([headView(emptyPhoto), shifted], [[92, 50]])

    expect(left).toMatchObject({ head: false, hidden: true })
    expect(right.hidden).toBe(true)
    expect(shown.hidden).toBe(false)
  })

  test("finds a head standing a little off its hole", () => {
    const photo = makePhoto((disc) => disc(54, 54, 4.25, 170))
    const view: HeadView = {
      photo,
      pixelOf: ([x, y]) => [x * 4, y * 4],
    }
    const [near] = bedHoles([view], [[50, 50]])
    const farPhoto = makePhoto((disc) => disc(58, 58, 4.25, 170))
    const [far] = bedHoles([{ ...view, photo: farPhoto }], [[50, 50]])

    expect(near.head).toBe(true)
    expect(far.head).toBe(false)
  })
})

describe("photographedHoles", () => {
  test("a hole under something seen, or out of the photos, is hidden", () => {
    const { camera } = DEFAULT_KIT
    if (!camera) throw new Error("The kit must have a camera")
    const photo = { width: 640, height: 480, spindleY: 100 }
    const picture: PhotoPixels = {
      width: 640,
      height: 480,
      data: new Uint8ClampedArray(640 * 480 * 4).fill(60),
    }
    const area = { min: [0, 50], max: [140, 150] } as const
    const mosaic = bedMosaic(camera, [photo], area, 1)
    const view: BedView = { mosaic, area, cell: 1 }
    const cell = 50 * mosaic.columns + 60
    expect(mosaic.photo[cell]).toBe(0)
    const column = cell % mosaic.columns
    const row = Math.floor(cell / mosaic.columns)
    const hole: Vec2 = [area.min[0] + (column + 0.5), area.max[1] - (row + 0.5)]
    const objects = [
      { kind: "stock", cells: Uint32Array.of(cell) },
    ] as BedObject[]

    const covered = photographedHoles(
      camera,
      [photo],
      [picture],
      view,
      objects,
      [hole, [-20, 100]]
    )
    const uncovered = photographedHoles(
      camera,
      [photo],
      [picture],
      view,
      [],
      [hole]
    )

    expect(covered.map(({ hidden }) => hidden)).toEqual([true, true])
    expect(uncovered[0].hidden).toBe(false)
  })
})

describe("mayHoldScrew", () => {
  test("holds for a hole the photos do not show, not for one seen empty", () => {
    const hole = { at: [0, 0] as const, head: false, hidden: false }
    expect(mayHoldScrew({ ...hole, hidden: true })).toBe(true)
    expect(mayHoldScrew({ ...hole, head: true })).toBe(true)
    expect(mayHoldScrew(hole)).toBe(false)
  })
})

describe("countsAsScrew", () => {
  const piece = (x: number, y: number) => ({
    corner: [x, y] as const,
    width: 50,
    depth: 50,
    cutouts: [],
  })
  const at = (x: number, y: number) => ({
    at: [x, y] as const,
    head: true,
    hidden: false,
  })

  test("counts what may be a screw near a piece or between two, not far from them", () => {
    const pieces = [piece(0, 0), piece(150, 0)]
    expect(countsAsScrew(at(69, 25), [piece(0, 0)])).toBe(true)
    expect(countsAsScrew(at(71, 25), [piece(0, 0)])).toBe(false)
    expect(countsAsScrew(at(100, 25), pieces)).toBe(true)
    expect(countsAsScrew(at(100, 90), pieces)).toBe(false)
    expect(countsAsScrew({ ...at(69, 25), head: false }, pieces)).toBe(false)
  })

  test("counts a hidden hole in line with a piece the photos end on", () => {
    const hidden = { at: [120, 25] as const, head: false, hidden: true }
    expect(countsAsScrew(hidden, [piece(0, 0)])).toBe(false)
    const cropped = { ...piece(0, 0), cropped: true }
    expect(countsAsScrew(hidden, [cropped])).toBe(true)
    expect(countsAsScrew({ ...hidden, at: [120, 120] }, [cropped])).toBe(false)
  })
})

describe("openHoles", () => {
  test("keeps heads beside a piece or in its cut-out, and hidden holes, not those under it", () => {
    const holes = [
      { at: [103, 40], head: true, hidden: false },
      { at: [98, 40], head: true, hidden: false },
      { at: [50, 35], head: true, hidden: false },
      { at: [120, 40], head: false, hidden: true },
      { at: [15, 60], head: true, hidden: false },
      { at: [130, 40], head: false, hidden: false },
    ] as const
    const pieces = [
      {
        corner: [0, 0] as const,
        width: 100,
        depth: 80,
        cutouts: [{ cutout: { x: 30, y: 20, width: 40, depth: 30 } }],
      },
    ]

    const kept = openHoles(holes, pieces, []).filter(mayHoldScrew)

    expect(kept.map(({ at }) => at)).toEqual([
      [103, 40],
      [98, 40],
      [50, 35],
      [120, 40],
    ])
  })

  test("keeps a screw seen against a piece whose typed size goes over it", () => {
    const seen = {
      corner: [100, 0],
      width: 100,
      depth: 80,
      cutouts: [],
    } as const
    const typed = { ...seen, corner: [50, 0], width: 200 } as const
    const stop = { at: [92, 40], head: true, hidden: false } as const
    const under = { at: [150, 40], head: true, hidden: false } as const
    expect(openHoles([stop, under], [seen], [], [typed])).toEqual([stop])
  })

  test("leaves out the clamp's own screw only", () => {
    const clamp = clampAt(0, 0)
    const slot = clampSlot(clamp)
    if (!slot) throw new Error("The clamp must have a slot")
    const middle: Vec2 = [
      (slot[0][0] + slot[1][0]) / 2,
      (slot[0][1] + slot[1][1]) / 2,
    ]
    const holes = [
      { at: middle, head: true, hidden: false },
      { at: [60, 60] as Vec2, head: true, hidden: false },
    ]

    expect(openHoles(holes, [], [clamp]).map(({ at }) => at)).toEqual([
      [60, 60],
    ])
    expect(openHoles(holes, [], []).map(({ at }) => at)).toEqual([
      middle,
      [60, 60],
    ])
  })
})

describe("holesToSearch", () => {
  test("keeps the holes against the stock, not those under it, by the tool sensor or taken", () => {
    const outside: Vec2 = [198, 240]
    const inside: Vec2 = [201, 240]
    const underStock: Vec2 = [250, 240]
    const bySensor: Vec2 = [110, 110]
    const taken: Vec2 = [150, 50]
    const kit = kitWithHoles([outside, inside, underStock, bySensor, taken])
    const screw = screwFixture(taken, "Screw")

    const free = holesToSearch(kit, [plateWith()])
    const occupied = holesToSearch(kit, [plateWith([screw])])

    expect(free).toEqual(expect.arrayContaining([outside, inside, taken]))
    expect(free).not.toContainEqual(underStock)
    expect(free).not.toContainEqual(bySensor)
    expect(occupied).not.toContainEqual(taken)
  })
})

describe("photoScrew and hasScrewAt", () => {
  test("a screw is exactly on its hole, unchecked, and found again there", () => {
    const screw = photoScrew([10, 10], "Screw")

    expect(screw.position).toEqual([10, 10, 0])
    expect(screw.fromPhoto).toBe(true)
    expect(screw.heightUnknown).toBe(true)
    expect(hasScrewAt([screw], [12, 10])).toBe(true)
    expect(hasScrewAt([screw], [20, 10])).toBe(false)
    expect(hasScrewAt([clampAt(10, 10)], [10, 10])).toBe(false)
  })

  test("a screw turned off leaves its hole free", () => {
    const screw = { ...photoScrew([10, 10], "Screw"), enabled: false }

    expect(hasScrewAt([screw], [10, 10])).toBe(false)
  })
})

describe("screwObstacles", () => {
  test("replaces only the unidentified obstacle that is the head", () => {
    const head: BedObstacle = {
      area: { centre: [52, 50], length: 9, width: 9, angle: 0 },
      stand: { centre: [50, 50], length: 14, width: 10, angle: 0 },
      surface: 81,
      confidence: 0.8,
    }
    const large: BedObstacle = {
      ...head,
      area: { centre: [50, 50], length: 40, width: 20, angle: 0 },
      stand: { centre: [50, 50], length: 40, width: 20, angle: 0 },
    }
    const far: BedObstacle = {
      ...head,
      area: { centre: [90, 90], length: 9, width: 9, angle: 0 },
      stand: { centre: [90, 90], length: 9, width: 9, angle: 0 },
    }
    const holes = [
      { at: [50, 50] as Vec2, head: true, hidden: false },
      { at: [90, 90] as Vec2, head: false, hidden: false },
    ]

    const replaced = screwObstacles(holes, [head, large, far])
    const withoutHead = screwObstacles([holes[1]], [far])

    expect(replaced).toHaveLength(3)
    expect(replaced).not.toContain(head)
    expect(replaced).toContain(large)
    expect(replaced).toContain(far)
    expect(replaced.find((obstacle) => obstacle.hole)?.hole).toEqual([50, 50])
    expect(withoutHead).toEqual([far])
  })

  test("keeps something else beside a screw", () => {
    const beside: BedObstacle = {
      area: { centre: [62.5, 50], length: 9, width: 9, angle: 0 },
      stand: { centre: [57, 50], length: 21, width: 21, angle: 0 },
      surface: 81,
      confidence: 0.8,
    }
    const holes = [{ at: [50, 50] as Vec2, head: true, hidden: false }]

    const result = screwObstacles(holes, [beside])

    expect(result).toContain(beside)
    expect(result.find((obstacle) => obstacle.hole)?.hole).toEqual([50, 50])
  })

  test("takes one thing at most for a head", () => {
    const first: BedObstacle = {
      area: { centre: [51, 50], length: 9, width: 9, angle: 0 },
      stand: { centre: [51, 50], length: 9, width: 9, angle: 0 },
      surface: 81,
      confidence: 0.8,
    }
    const second: BedObstacle = {
      ...first,
      area: { ...first.area, centre: [53, 50] },
      stand: { ...first.stand, centre: [53, 50] },
    }
    const holes = [{ at: [50, 50] as Vec2, head: true, hidden: false }]

    const result = screwObstacles(holes, [first, second])

    expect(result).toHaveLength(2)
    expect(result).toContain(second)
    expect(result).not.toContain(first)
  })

  test("a hole the photo does not show whole is listed as such", () => {
    const hidden = screwObstacles(
      [{ at: [50, 50] as Vec2, head: false, hidden: true }],
      []
    )
    const seen = screwObstacles(
      [{ at: [50, 50] as Vec2, head: true, hidden: false }],
      []
    )

    expect(hidden).toHaveLength(1)
    expect(hidden[0]).toMatchObject({ hole: [50, 50], hidden: true })
    expect(seen).toHaveLength(1)
    expect(seen[0].hidden).toBeUndefined()
  })
})
