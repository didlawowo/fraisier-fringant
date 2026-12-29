import { describe, expect, test } from "vitest"
import { DEFAULT_KIT as kit } from "@/domain/fixtures/catalog"
import { bedMosaic, mapPoint, photoToBed } from "@/domain/fixtures/bed-photo"
import type { PlanePoint } from "@/domain/fixtures/bed-photo"
import { bedLevels, bedObjects } from "@/domain/fixtures/bed-objects"
import {
  bedPieces,
  pieceOpenings,
  photosApart,
} from "@/domain/fixtures/bed-pieces"

function machineCamera() {
  const { camera } = kit
  if (!camera?.shade) throw new Error("The kit's camera has no shade")
  return { camera, shade: camera.shade }
}
const { camera, shade } = machineCamera()

const area = { min: [-20, -20] as const, max: [186, 186] as const }
const photos = [163, 103, 43].map((spindleY) => ({
  width: 640,
  height: 480,
  spindleY,
}))

// Grey of a log luminance.
const inv = (l: number) =>
  Math.min(255, 255 * Math.max(0, Math.exp(l) - 1e-3) ** (1 / 2.2))

const bare = (u: number, v: number) =>
  shade.shading[0] * u +
  shade.shading[1] * v +
  shade.shading[2] * u * u +
  shade.shading[3] * u * v +
  shade.shading[4] * v * v

type Scene = {
  height: number
  wall?: number
  hole?: [number, number, number, number]
  light?: (
    x: number,
    y: number,
    index: number,
    floor: boolean
  ) => number | undefined
}

type Box = readonly [number, number, number, number]

const PIECE: Box = [0, 100, 40, 160]
const DEFAULT_HOLE: Box = [30, 70, 85, 115]

const inside = ([x, y]: PlanePoint, [minX, maxX, minY, maxY]: Box) =>
  x > minX && x < maxX && y > minY && y < maxY

const levelAt = (spindleY: number) =>
  shade.level[camera.stops?.indexOf(spindleY) ?? -1]

type Cutout = {
  readonly minX: number
  readonly maxX: number
  readonly minY: number
  readonly maxY: number
  readonly doubtful: boolean
}

const cutouts = (scene: Scene): Cutout[] => {
  const hole = scene.hole ?? DEFAULT_HOLE
  const pictures = photos.map((photo, index) => {
    const topPlane = photoToBed(camera, photo, scene.height)
    const bedPlane = photoToBed(camera, photo, 0)
    const data = new Uint8ClampedArray(photo.width * photo.height * 4)

    for (let row = 0; row < photo.height; row++) {
      for (let column = 0; column < photo.width; column++) {
        const pixel: PlanePoint = [column + 0.5, row + 0.5]
        const a = mapPoint(topPlane, pixel)
        const f = mapPoint(bedPlane, pixel)
        if (!a || !f) throw new Error("A pixel does not show the bed")
        let l = 0

        if (inside(a, PIECE) && !inside(a, hole)) {
          l = scene.light?.(a[0], a[1], index, false) ?? 1
        } else if (inside(f, PIECE)) {
          l = inside(f, hole)
            ? (scene.light?.(f[0], f[1], index, true) ?? 0)
            : (scene.wall ?? 0)
        }

        const grey =
          row + 0.5 < 24
            ? inv(-1.9 - levelAt(photo.spindleY))
            : inv(
                -1.9 +
                  bare((column + 0.5) / 640 - 0.5, (row + 0.5) / 480 - 0.5) +
                  l
              )

        const at = (row * photo.width + column) * 4
        data[at] = grey
        data[at + 1] = grey
        data[at + 2] = grey
        data[at + 3] = 255
      }
    }

    return { width: photo.width, height: photo.height, data }
  })

  const mosaic = bedMosaic(camera, photos, area, 0.5)
  const view = { mosaic, area, cell: 0.5 }
  const objects = bedObjects(camera, photos, pictures, view, [
    { length: 65, width: 20 },
  ])
  const levels = bedLevels(camera, photos, pictures, view)
  if (!levels) throw new Error("The bed levels could not be computed")

  const openings = pieceOpenings(
    objects,
    [],
    { mosaic, cell: 0.5, levels },
    photosApart(camera, photos, pictures, view)
  )
  const pieces = bedPieces(
    { camera, photos, view, objects, openings, clamps: [] },
    objects.map(() => scene.height)
  )

  expect(pieces).toHaveLength(1)
  const [piece] = pieces

  return piece.cutouts.map(({ cutout, doubtful }) => ({
    minX: piece.corner[0] + cutout.x,
    maxX: piece.corner[0] + cutout.x + cutout.width,
    minY: piece.corner[1] + cutout.y,
    maxY: piece.corner[1] + cutout.y + cutout.depth,
    doubtful: doubtful ?? false,
  }))
}

const expectAround = (
  cut: Cutout,
  [minX, maxX, minY, maxY]: Box,
  within = 1.5
) => {
  expect(Math.abs(cut.minX - minX)).toBeLessThanOrEqual(within)
  expect(Math.abs(cut.maxX - maxX)).toBeLessThanOrEqual(within)
  expect(Math.abs(cut.minY - minY)).toBeLessThanOrEqual(within)
  expect(Math.abs(cut.maxY - maxY)).toBeLessThanOrEqual(within)
}

describe("piece openings", () => {
  test.each([6, 12, 20])(
    "an opening of a piece %s mm thick does not grow over its material",
    (height) => {
      const found = cutouts({ height, wall: 0 })
      expect(found).toHaveLength(1)
      const [cut] = found
      expectAround(cut, DEFAULT_HOLE)
      expect(cut.doubtful).toBe(true)
    }
  )

  test("dull metal one photo shows beside an opening is not the bed", () => {
    const found = cutouts({
      height: 3,
      hole: [30, 50, 85, 115],
      light: (x, y, index, floor) =>
        !floor && index === 1 && x >= 50 && x < 85 && y > 80 && y < 120
          ? 0.4 + 0.6 * Math.max(0, (x - 77) / 8)
          : undefined,
    })
    expect(found).toHaveLength(1)
    const [cut] = found
    expectAround(cut, [30, 50, 85, 115])
  })

  test("glare across an opening is cleared by the other photos", () => {
    const found = cutouts({
      height: 3,
      light: (x, _y, index, floor) =>
        floor && index === 1 && x > 45 && x < 55 ? 0.7 : undefined,
    })
    expect(found).toHaveLength(1)
    const [cut] = found
    expectAround(cut, DEFAULT_HOLE)
    expect(cut.doubtful).toBe(true)
  })

  test("glare over an opening's side is cleared by the other photos", () => {
    const found = cutouts({
      height: 3,
      light: (x, _y, index, floor) =>
        floor && index === 1 && x > 58 ? 0.7 : undefined,
    })
    expect(found).toHaveLength(1)
    const [cut] = found
    expectAround(cut, DEFAULT_HOLE)
  })

  test("a dark patch only one photo shows is to be checked", () => {
    const found = cutouts({
      height: 3,
      hole: [0, 0, 0, 0],
      light: (x, y, index, floor) =>
        !floor && index === 1 && x > 30 && x < 60 && y > 80 && y < 115
          ? 0.2
          : undefined,
    })
    expect(found).toHaveLength(1)
    const [cut] = found
    expect(cut.doubtful).toBe(true)
  })

  test("an opening two photos show alike is sure", () => {
    const found = cutouts({ height: 0 })
    expect(found).toHaveLength(1)
    const [cut] = found
    expectAround(cut, DEFAULT_HOLE)
    expect(cut.doubtful).toBe(false)
  })
})
