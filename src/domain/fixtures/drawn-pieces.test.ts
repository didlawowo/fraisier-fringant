import { describe, expect, test } from "vitest"
import {
  drawnFrom,
  drawnPieces,
  movedFrame,
  pulledFrame,
} from "@/domain/fixtures/drawn-pieces"
import type { PieceEdit } from "@/domain/fixtures/drawn-pieces"
import type { BedFindings, BedPiece } from "@/domain/fixtures/bed-pieces"

const area = { min: [0, 0], max: [200, 200] } as const

/** One photo, its lens over the middle of the bed and 200 mm above it. */
const findings = {
  camera: { position: [100, 0, 200] },
  photos: [{ width: 4, height: 4, spindleY: 100 }],
  view: {
    cell: 1,
    area,
    mosaic: { columns: 200, rows: 200, photo: new Int8Array(200 * 200) },
  },
} as unknown as BedFindings

const piece = (
  corner: readonly [number, number],
  size: number,
  cutouts: BedPiece["cutouts"] = []
): BedPiece => ({
  corner,
  width: size,
  depth: size,
  square: true,
  cropped: true,
  cutouts,
})

const asFound: PieceEdit = { drawn: null, removed: false }

/** A large piece whose corner the second one takes. */
const large = piece([0, 0], 100, [
  { key: "piece-1", cutout: { x: 60, y: 60, width: 40, depth: 40 } },
  { key: "opening-0", cutout: { x: 10, y: 10, width: 20, depth: 20 } },
])
const small = piece([61, 61], 50)

describe("movedFrame and pulledFrame", () => {
  const frame = { min: [10, 10], max: [60, 60] } as const

  test("keep the frame within the photo, at its size when it moves", () => {
    expect(movedFrame(frame, [-30, 200], area)).toEqual({
      min: [0, 150],
      max: [50, 200],
    })
  })

  test("pull only the sides asked for, never past the other one", () => {
    expect(pulledFrame(frame, [1, 0], [20, 20], area)).toEqual({
      min: [10, 10],
      max: [80, 60],
    })
    expect(pulledFrame(frame, [-1, -1], [90, -30], area)).toEqual({
      min: [55, 0],
      max: [60, 60],
    })
  })
})

describe("drawnPieces", () => {
  test("leaves found pieces as they are", () => {
    expect(
      drawnPieces(findings, [large, small], [asFound, asFound], [])
    ).toEqual([large, small])
  })

  test("a removed piece no longer cuts the others, whose own openings stay", () => {
    const [kept] = drawnPieces(
      findings,
      [large, small],
      [asFound, { drawn: null, removed: true }],
      []
    )
    expect(kept.cutouts.map(({ key }) => key)).toEqual(["opening-0"])
  })

  test("a cut-out follows the piece that takes its place, unless drawn by hand", () => {
    const moved: PieceEdit = {
      removed: false,
      drawn: {
        frame: { min: [41, 71], max: [91, 121] },
        cuts: [],
        square: true,
      },
    }
    const [follows] = drawnPieces(
      findings,
      [large, small],
      [asFound, moved],
      []
    )
    expect(follows.cutouts[0].cutout).toEqual({
      x: 40,
      y: 70,
      width: 52,
      depth: 30,
    })

    const byHand = drawnFrom(large)
    const held: PieceEdit = {
      removed: false,
      drawn: {
        ...byHand,
        cuts: byHand.cuts.map((cut) => ({ ...cut, byHand: true })),
      },
    }
    const [stays] = drawnPieces(findings, [large, small], [held, moved], [])
    expect(stays.cutouts[0].cutout).toEqual(large.cutouts[0].cutout)
  })

  test("a corrected piece is brought back for its height, its cut-outs with it", () => {
    const [raised] = drawnPieces(
      findings,
      [large],
      [{ drawn: drawnFrom(large), removed: false }],
      [20]
    )
    // A tenth of the way up to the lens: a tenth nearer the point under it.
    expect(raised).toMatchObject({ corner: [10, 10], width: 90, depth: 90 })
    expect(raised.cropped).toBe(false)
    expect(raised.cutouts[1].cutout).toEqual({
      x: 9,
      y: 9,
      width: 18,
      depth: 18,
    })
  })

  test("keeps within a piece only what its cut-outs take of it", () => {
    const drawn = drawnFrom(large)
    const [shorter] = drawnPieces(
      findings,
      [large],
      [
        {
          removed: false,
          drawn: { ...drawn, frame: { min: [20, 0], max: [55, 100] } },
        },
      ],
      []
    )
    expect(shorter.cutouts).toEqual([
      {
        key: "opening-0",
        doubtful: undefined,
        cutout: { x: 0, y: 10, width: 10, depth: 20 },
      },
    ])
  })
})
