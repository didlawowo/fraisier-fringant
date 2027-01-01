import { describe, expect, test } from "vitest"
import {
  cutoutKeys,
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

const asFound: PieceEdit = { frame: null, cuts: [], removed: false }

const drawnAt = (
  min: readonly [number, number],
  max: readonly [number, number]
): PieceEdit => ({ ...asFound, frame: { min, max } })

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

test("a piece's place is left out with its parts that are no cut-outs of their own", () => {
  const cutout = { x: 0, y: 0, width: 9, depth: 9 }
  expect(cutoutKeys("piece-1", [])).toEqual(["piece-1", "beside-1", "over-1"])
  expect(cutoutKeys("piece-1", [{ key: "beside-1", cutout }])).toEqual([
    "piece-1",
    "over-1",
  ])
  expect(cutoutKeys("drawn-0", [])).toEqual(["drawn-0"])
})

describe("drawnPieces", () => {
  test("leaves found pieces as they are", () => {
    expect(
      drawnPieces(findings, [large, small], [asFound, asFound], [])
    ).toEqual([large, small])
  })

  test("the opening a removed piece lay in stays, to be checked", () => {
    const [kept] = drawnPieces(
      findings,
      [large, small],
      [asFound, { ...asFound, removed: true }],
      []
    )
    expect(kept.cutouts).toEqual([
      { ...large.cutouts[0], doubtful: true },
      large.cutouts[1],
    ])
  })

  test("a piece drawn over another takes its place in the larger one", () => {
    const plain = piece([0, 0], 100)
    const [over, added] = drawnPieces(
      findings,
      [plain],
      [asFound, drawnAt([20, 30], [60, 60])],
      []
    )
    expect(over.cutouts).toEqual([
      {
        key: "piece-1",
        doubtful: true,
        cutout: { x: 19, y: 29, width: 42, depth: 32 },
      },
    ])
    expect(added.cutouts).toEqual([])
  })

  test("a cut-out follows the piece that takes its place, away and back, whichever is redrawn", () => {
    const cutsWith = (own: PieceEdit, other: PieceEdit) =>
      drawnPieces(findings, [large, small], [own, other], [])[0].cutouts.find(
        ({ key }) => key === "piece-1"
      )?.cutout
    const moved = drawnAt([41, 71], [91, 121])
    const place = { x: 40, y: 70, width: 52, depth: 30 }
    expect(cutsWith(asFound, moved)).toEqual(place)
    expect(cutsWith(drawnAt([0, 0], [100, 100]), moved)).toEqual(place)
    expect(cutsWith(asFound, drawnAt([120, 120], [170, 170]))).toBeUndefined()
    expect(cutsWith(drawnAt([0, 0], [120, 100]), asFound)).toEqual({
      x: 60,
      y: 60,
      width: 52,
      depth: 40,
    })
  })

  test("the place of a piece is at its own height, not that of the piece it is in", () => {
    const [flat] = drawnPieces(
      findings,
      [piece([0, 0], 100), piece([50, 50], 20)],
      [drawnAt([0, 0], [100, 100]), drawnAt([50, 50], [70, 70])],
      [0, 20]
    )
    expect(flat.cutouts[0].cutout).toEqual({
      x: 54,
      y: 54,
      width: 20,
      depth: 20,
    })
  })

  test("the bed seen beside a piece stays missing when that piece is moved", () => {
    const beside = { min: [40, 60], max: [100, 100] } as const
    const opened = piece([0, 0], 100, [
      {
        key: "piece-1",
        cutout: { x: 40, y: 60, width: 60, depth: 40 },
        beside,
      },
    ])
    const cuts = (min: [number, number], max: [number, number]) =>
      drawnPieces(
        findings,
        [opened, small],
        [asFound, drawnAt(min, max)],
        []
      )[0].cutouts.map(({ cutout }) => cutout)
    const opening = { x: 40, y: 60, width: 60, depth: 40 }
    expect(cuts([62, 61], [112, 111])).toEqual([opening])
    expect(cuts([130, 130], [180, 180])).toEqual([opening])
  })

  test("a piece moved off the bed seen beside it takes no material between the two", () => {
    const opened = piece([0, 0], 100, [
      {
        key: "piece-1",
        cutout: { x: 40, y: 60, width: 20, depth: 40 },
        beside: { min: [40, 60], max: [60, 100] },
      },
    ])
    const [under] = drawnPieces(
      findings,
      [opened, small],
      [asFound, drawnAt([56, 11], [106, 61])],
      []
    )
    expect(under.cutouts.map(({ key, cutout }) => [key, cutout])).toEqual([
      ["piece-1", { x: 55, y: 10, width: 45, depth: 52 }],
      ["beside-1", { x: 40, y: 60, width: 20, depth: 40 }],
    ])
  })

  test("which piece is cut out and the cut-outs' keys stay those of the photo at any height", () => {
    const pieces = [piece([0, 0], 80), piece([60, 0], 78)]
    const edits = [drawnAt([0, 0], [80, 80]), drawnAt([60, 0], [138, 78])]
    const keys = (tops: number[]) =>
      drawnPieces(findings, pieces, edits, tops).map(({ cutouts }) =>
        cutouts.map(({ key }) => key)
      )
    expect(keys([])).toEqual([["piece-1"], []])
    expect(keys([20, 0])).toEqual([["piece-1"], []])
  })

  test("a cut-out drawn by hand stays, for good or until its piece is off it", () => {
    const held: PieceEdit = {
      ...asFound,
      cuts: [{ key: "piece-1", frame: { min: [60, 60], max: [100, 100] } }],
    }
    const moved = drawnAt([0, 0], [30, 30])
    const [stays] = drawnPieces(findings, [large, small], [held, moved], [])
    expect(stays.cutouts[0]).toEqual({
      key: "piece-1",
      cutout: large.cutouts[0].cutout,
    })
    const [off] = drawnPieces(
      findings,
      [large],
      [{ ...held, frame: { min: [0, 0], max: [50, 50] } }],
      []
    )
    expect(off.cutouts.map(({ key }) => key)).toEqual(["opening-0"])
  })

  test("a redrawn piece is brought back for its height, and may still go on past the photo", () => {
    const [raised] = drawnPieces(
      findings,
      [large],
      [drawnAt([0, 0], [100, 100])],
      [20]
    )
    // A tenth of the way up to the lens: a tenth nearer the point under it.
    expect(raised).toMatchObject({
      corner: [10, 10],
      width: 90,
      depth: 90,
      cropped: true,
    })
  })
})
