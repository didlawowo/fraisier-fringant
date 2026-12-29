import { describe, expect, test } from "vitest"

import {
  bedPieces,
  doubtfulPieceCutouts,
  flatStrips,
  pieceOpenings,
} from "./bed-pieces"
import type { BedFindings } from "./bed-pieces"
import type { BedObject, BedView } from "./bed-objects"
import { bedMosaic, mapPoint, mosaicPixels, photoToBed } from "./bed-photo"
import type {
  BedArea,
  BedMosaic,
  BedPhoto,
  PhotoPixels,
  PlanePoint,
} from "./bed-photo"
import type { LitCells } from "./bed-tops"
import type { MachineCamera } from "./fixture-kit"

const COLUMNS = 100
const ROWS = 100
const CELL = 1
const OPENING = { left: 30, right: 69, top: 30, bottom: 59 } as const
const STOCK = { left: 10, right: 89, top: 10, bottom: 89 } as const

type Box = Record<keyof typeof OPENING, number>
type Paint = (
  column: number,
  row: number
) => number | { readonly level: number; readonly photo?: number } | undefined

const at = (column: number, row: number) => row * COLUMNS + column
const inside = (column: number, row: number, box: Box) =>
  column >= box.left &&
  column <= box.right &&
  row >= box.top &&
  row <= box.bottom

function rect(left: number, right: number, top: number, bottom: number) {
  const cells: number[] = []
  for (let row = top; row <= bottom; row++)
    for (let column = left; column <= right; column++)
      cells.push(at(column, row))
  return Uint32Array.from(cells)
}

function boundsOf(cells: Iterable<number>) {
  let left = Infinity
  let right = -1
  let top = Infinity
  let bottom = -1
  for (const cell of cells) {
    const column = cell % COLUMNS
    const row = Math.floor(cell / COLUMNS)
    left = Math.min(left, column)
    right = Math.max(right, column)
    top = Math.min(top, row)
    bottom = Math.max(bottom, row)
  }
  return { left, right, top, bottom }
}

function lit(paint: Paint, photo = 0): LitCells {
  const levels = new Float32Array(COLUMNS * ROWS)
  const photos = new Int16Array(COLUMNS * ROWS).fill(photo)
  const pixels = new Float32Array(COLUMNS * ROWS * 2)
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const index = at(column, row)
      const value = paint(column, row)
      const level = typeof value === "number" ? value : (value?.level ?? 0)
      levels[index] = level
      if (typeof value === "object" && value.photo !== undefined)
        photos[index] = value.photo
    }
  }
  const mosaic: BedMosaic = {
    columns: COLUMNS,
    rows: ROWS,
    photo: photos,
    pixel: pixels,
  }
  return { mosaic, cell: CELL, levels }
}

const stockPaint = (column: number, row: number) =>
  inside(column, row, STOCK) ? 1.5 : 0

const openingPaint = (column: number, row: number) => {
  if (inside(column, row, OPENING)) return 0
  return stockPaint(column, row)
}

const glarePaint = (
  column: number,
  row: number,
  left: number,
  right: number
) => {
  if (inside(column, row, OPENING)) {
    if (column >= left && column <= right) return 1
    return 0
  }
  return stockPaint(column, row)
}

const cleanOpening = () => lit(openingPaint)
const stockObject = (cells = rect(10, 89, 10, 89)): BedObject => ({
  kind: "stock",
  cells,
})

const camera: MachineCamera = {
  position: [50, 50, 1000],
  target: [50, 50, 0],
  fov: 45,
  aspect: 4 / 3,
  stops: [0],
}
const photos: readonly BedPhoto[] = [{ width: 640, height: 480, spindleY: 0 }]
const area: BedArea = { min: [0, 0], max: [100, 100] }
const mosaic: BedMosaic = {
  columns: COLUMNS,
  rows: ROWS,
  photo: new Int16Array(COLUMNS * ROWS),
  pixel: new Float32Array(COLUMNS * ROWS * 2),
}
const view: BedView = { mosaic, area, cell: CELL }

function findings(
  objects: readonly BedObject[],
  openings: BedFindings["openings"],
  strips?: readonly boolean[]
): BedFindings {
  return {
    camera,
    photos,
    view,
    objects,
    openings,
    clamps: [],
    ...(strips ? { strips } : {}),
  }
}

describe("pieceOpenings", () => {
  test("an opening stops at material as wide as a cut-out", () => {
    const main = lit((column, row) => glarePaint(column, row, 58, 69))
    const clean = lit((column, row) => {
      if (inside(column, row, { left: 58, right: 69, top: 40, bottom: 46 }))
        return 1.5
      return openingPaint(column, row)
    })
    const openings = pieceOpenings([stockObject()], [], main, [main, clean])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells).right).toBe(57)
  })

  test("a photo the piece looks dark in is not believed", () => {
    const main = lit((column, row) => glarePaint(column, row, 58, 69))
    const dark = lit(() => 0)
    const openings = pieceOpenings([stockObject()], [], main, [main, dark])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells).right).toBe(57)
  })

  test("glare beside an opening leaves it to be checked", () => {
    const photo = lit((column, row) => {
      if (inside(column, row, { left: 70, right: 75, top: 30, bottom: 59 }))
        return 1
      return openingPaint(column, row)
    })
    const openings = pieceOpenings([stockObject()], [], photo, [
      photo,
      photo,
    ])[0]
    expect(openings).toHaveLength(1)
    expect(openings[0].doubtful).toBe(true)
  })

  test("an opening with something over its side is to be checked", () => {
    const otherCells = rect(70, 73, 30, 59)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      stockObject(Uint32Array.from(pieceCells)),
      { kind: "stock", cells: otherCells },
    ]
    const main = cleanOpening()
    const openings = pieceOpenings(objects, [], main, [main, main])[0]
    expect(openings).toHaveLength(1)
    expect(openings[0].doubtful).toBe(true)
  })

  test("what hides an opening is not taken for material", () => {
    const main = lit((column, row) => {
      if (inside(column, row, { left: 62, right: 65, top: 30, bottom: 51 }))
        return 1.5
      return glarePaint(column, row, 58, 69)
    })
    const clean = cleanOpening()
    const otherCells = rect(62, 65, 30, 51)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      stockObject(Uint32Array.from(pieceCells)),
      { kind: "stock", cells: otherCells },
    ]
    const openings = pieceOpenings(objects, [], main, [clean])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells).right).toBe(69)
  })

  test("a piece found on a few lines only takes no place in another one", () => {
    const other = new Set([...rect(50, 89, 10, 14), ...rect(50, 54, 10, 39)])
    const otherCells = Uint32Array.from(other)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      stockObject(Uint32Array.from(pieceCells)),
      { kind: "stock", cells: otherCells },
    ]
    const main = lit((column, row) => {
      if (inside(column, row, { left: 60, right: 80, top: 20, bottom: 34 }))
        return 0
      return stockPaint(column, row)
    })
    const openings = pieceOpenings(objects, [], main, [main])[0]
    expect(openings).toHaveLength(1)
    expect(openings[0].beside).toBeUndefined()
  })
  test("glare across an opening does not split it when another photo shows the bed there", () => {
    const main = lit((column, row) => glarePaint(column, row, 48, 53))
    const clean = lit(openingPaint)
    const openings = pieceOpenings([stockObject()], [], main, [main, clean])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells)).toEqual(OPENING)
    expect(openings[0].doubtful).toBe(true)

    const withoutApart = pieceOpenings([stockObject()], [], main)[0] ?? []
    expect(
      withoutApart.some(
        (opening) =>
          boundsOf(opening.cells).left === OPENING.left &&
          boundsOf(opening.cells).right === OPENING.right
      )
    ).toBe(false)
  })

  test("an edge under glare is put back where another photo shows it", () => {
    const main = lit((column, row) => glarePaint(column, row, 58, 69))
    const clean = lit(openingPaint)
    const openings = pieceOpenings([stockObject()], [], main, [main, clean])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells).right).toBe(OPENING.right)
    expect(openings[0].doubtful).toBe(true)

    const withoutApart = pieceOpenings([stockObject()], [], main)[0] ?? []
    expect(
      withoutApart.every((opening) => boundsOf(opening.cells).right < 60)
    ).toBe(true)
  })

  test("an opening two photos show alike is not doubtful", () => {
    const main = cleanOpening()
    const clean = cleanOpening()
    const two = pieceOpenings([stockObject()], [], main, [clean, clean])[0]
    expect(two).toHaveLength(1)
    expect(two[0].doubtful).toBe(false)

    const one = pieceOpenings([stockObject()], [], main, [clean])[0]
    expect(one[0].doubtful).toBe(true)
  })

  test("a photo showing little of the piece is not believed", () => {
    const main = lit((column, row) => glarePaint(column, row, 58, 69))
    // Bright enough to be the piece, but showing one end of it.
    const sparse = lit((column) => ({
      level: column >= 70 ? 1.5 : 0,
      photo: column >= 55 ? 0 : -1,
    }))
    const openings = pieceOpenings([stockObject()], [], main, [sparse])[0]
    expect(openings).toHaveLength(1)
    expect(boundsOf(openings[0].cells).right).toBe(57)
  })

  test("an opening stops at the top seen, and is to be checked where others see the bed", () => {
    const wide = lit((column, row) =>
      inside(column, row, { ...OPENING, right: 80 })
        ? 0
        : stockPaint(column, row)
    )
    const openings = pieceOpenings([stockObject()], [], cleanOpening(), [
      wide,
      wide,
    ])[0]
    expect(boundsOf(openings[0].cells)).toEqual(OPENING)
    expect(openings[0].doubtful).toBe(true)
  })

  test("the bed seen beside another piece widens the place it takes", () => {
    const otherCells = rect(50, 99, 5, 39)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const band = { left: 45, right: 86, top: 40, bottom: 54 }
    const main = lit((column, row) => {
      if (inside(column, row, band)) return 0
      if (inside(column, row, { left: 50, right: 99, top: 5, bottom: 39 }))
        return 1.2
      return stockPaint(column, row)
    })
    const objects: BedObject[] = [
      { kind: "stock", cells: Uint32Array.from(pieceCells) },
      { kind: "stock", cells: otherCells },
    ]
    const openings = pieceOpenings(objects, [], main, [main])[0] ?? []
    const beside = openings.find((opening) => opening.beside === 1)
    expect(beside?.doubtful).toBe(true)
    expect(boundsOf(beside?.cells ?? []).bottom).toBe(band.bottom)
  })
})

describe("bedPieces", () => {
  test("of two pieces in one place, the one that shows least there has the cut-out", () => {
    const otherCells = rect(50, 99, 5, 39)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      { kind: "stock", cells: Uint32Array.from(pieceCells) },
      { kind: "stock", cells: otherCells },
    ]
    const pieces = bedPieces(findings(objects, [[], []]), [0, 0])
    expect(pieces[0].cutouts).toHaveLength(1)
    expect(pieces[1].cutouts).toHaveLength(0)
  })

  test("the cut-out of what may be a reflection is told apart", () => {
    const otherCells = rect(50, 99, 5, 39)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      { kind: "stock", cells: Uint32Array.from(pieceCells) },
      { kind: "stock", cells: otherCells },
    ]
    const withStrips = bedPieces(
      findings(objects, [[], []], [false, true]),
      [0, 0]
    )
    expect(doubtfulPieceCutouts(withStrips)).toEqual(["piece-1"])
    expect(withStrips[0].cutouts).toHaveLength(1)
    expect(withStrips[0].cutouts[0].key).toBe("piece-1")

    const withoutStrips = bedPieces(findings(objects, [[], []]), [0, 0])
    expect(doubtfulPieceCutouts(withoutStrips)).toEqual([])
  })
  const piece = stockObject()
  const opening = (doubtful: boolean) => ({
    kind: "stock" as const,
    cells: rect(30, 69, 30, 59),
    doubtful,
  })

  test("a doubtful opening gives a cut-out to check, a sure one does not", () => {
    const doubtful = bedPieces(findings([piece], [[opening(true)]]), [0])[0]
    const sure = bedPieces(findings([piece], [[opening(false)]]), [0])[0]
    expect(doubtful.cutouts[0].doubtful).toBe(true)
    expect(sure.cutouts[0].doubtful).toBe(false)
  })

  test("the bed beside a piece joins that piece's cut-out", () => {
    const otherCells = rect(50, 99, 5, 39)
    const other = new Set(otherCells)
    const pieceCells = rect(10, 89, 10, 89).filter((cell) => !other.has(cell))
    const objects: BedObject[] = [
      { kind: "stock", cells: Uint32Array.from(pieceCells) },
      { kind: "stock", cells: otherCells },
    ]
    const beside = {
      kind: "stock" as const,
      cells: rect(45, 86, 40, 54),
      beside: 1,
      doubtful: true,
    }
    const withOpening = bedPieces(findings(objects, [[beside], []]), [0, 0])[0]
    const withoutOpening = bedPieces(findings(objects, [[], []]), [0, 0])[0]
    expect(withOpening.cutouts).toHaveLength(1)
    expect(withOpening.cutouts[0].key).toBe("piece-1")
    expect(withOpening.cutouts[0].doubtful).toBe(true)
    expect(withOpening.cutouts[0].cutout.depth).toBeGreaterThan(
      withoutOpening.cutouts[0].cutout.depth
    )

    const farObjects: BedObject[] = [
      piece,
      { kind: "stock", cells: rect(92, 99, 0, 8) },
    ]
    const far = bedPieces(findings(farObjects, [[beside], []]), [0, 0])[0]
    // The same cut-out, whether their thickness has the two rectangles meet or not.
    expect(far.cutouts[0].key).toBe("piece-1")
  })

  test("strips makes the piece doubtful", () => {
    const base = findings([piece], [[]])
    expect(bedPieces({ ...base, strips: [true] }, [0])[0].doubtful).toBe(true)
    expect(bedPieces(base, [0])[0].doubtful).toBe(false)
  })
})

type Shape = {
  readonly centre: PlanePoint
  readonly length: number
  readonly width: number
  readonly colour: readonly [number, number, number]
  readonly height: number
}

const stripCamera: MachineCamera = {
  position: [-60, 0, 90],
  target: [50, 0, 0],
  fov: 45,
  aspect: 4 / 3,
  stops: [80, 140],
}
const stripPhotos: readonly BedPhoto[] = [
  { width: 640, height: 480, spindleY: 80 },
  { width: 640, height: 480, spindleY: 140 },
]
const stripArea: BedArea = { min: [0, 50], max: [140, 170] }
const stripView: BedView = {
  mosaic: bedMosaic(stripCamera, stripPhotos, stripArea, CELL),
  area: stripArea,
  cell: CELL,
}
const BED = [90, 90, 90] as const
const OBJECT = [220, 220, 220] as const

const renderStrip = (shape: Shape): PhotoPixels[] =>
  stripPhotos.map((photo) => {
    const data = new Uint8ClampedArray(photo.width * photo.height * 4)
    const matrix = photoToBed(stripCamera, photo, shape.height)
    for (let row = 0; row < photo.height; row++) {
      for (let column = 0; column < photo.width; column++) {
        const index = (row * photo.width + column) * 4
        data[index + 3] = 255
        const point = mapPoint(matrix, [column + 0.5, row + 0.5])
        const onStrip =
          point !== null &&
          Math.abs(point[0] - shape.centre[0]) <= shape.length / 2 &&
          Math.abs(point[1] - shape.centre[1]) <= shape.width / 2
        const colour = onStrip ? OBJECT : BED
        data[index] = colour[0]
        data[index + 1] = colour[1]
        data[index + 2] = colour[2]
      }
    }
    return { width: photo.width, height: photo.height, data }
  })

const stripObject = (pictures: readonly PhotoPixels[]): BedObject => {
  const pixels = mosaicPixels(stripView.mosaic, pictures)
  const cells: number[] = []
  for (
    let index = 0;
    index < stripView.mosaic.columns * stripView.mosaic.rows;
    index++
  )
    if (pixels[index * 4] > 180) cells.push(index)
  return { kind: "stock", cells: Uint32Array.from(cells) }
}

const strips = (shape: Shape) => {
  const pictures = renderStrip(shape)
  const pixels = mosaicPixels(stripView.mosaic, pictures)
  return flatStrips(
    stripCamera,
    stripPhotos,
    pictures,
    stripView,
    pixels,
    [stripObject(pictures)],
    [{ length: 65, width: 20 }]
  )
}

describe("flatStrips", () => {
  test("a strip lying flat is a possible reflection", () => {
    const shape: Shape = {
      centre: [70, 110],
      length: 90,
      width: 30,
      colour: OBJECT,
      height: 0,
    }
    expect(strips(shape)).toEqual([true])
  })

  test("the same strip with its top raised is not a reflection", () => {
    const shape: Shape = {
      centre: [70, 110],
      length: 90,
      width: 30,
      colour: OBJECT,
      height: 6,
    }
    expect(strips(shape)).toEqual([false])
  })

  test("a flat patch wider than two clamps is not a strip", () => {
    const shape: Shape = {
      centre: [70, 110],
      length: 90,
      width: 60,
      colour: OBJECT,
      height: 0,
    }
    expect(strips(shape)).toEqual([false])
  })
})
