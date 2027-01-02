import { bedHoles } from "@/domain/fixtures/bed-heads"
import {
  bedObstacles,
  levelPhoto,
  shifted,
} from "@/domain/fixtures/bed-obstacles"
import type { BedObstacle, KnownShape } from "@/domain/fixtures/bed-obstacles"
import { mapPoint } from "@/domain/fixtures/bed-photo"
import type {
  BedArea,
  BedPicture,
  PhotoPixels,
} from "@/domain/fixtures/bed-photo"
import { registerBed } from "@/domain/fixtures/bed-registration"
import type { BedRegistration } from "@/domain/fixtures/bed-registration"
import { screwObstacles } from "@/domain/fixtures/bed-screws"
import { FIXTURE_KITS } from "@/domain/fixtures/catalog"
import { clampMatches } from "@/domain/fixtures/clamp-matching"
import type { PhotoHoles } from "@/domain/fixtures/fixture-kit"
import type { Vec2 } from "@/domain/geometry/frame"

/** What a photo taken by hand is searched with. */
export type ObstacleSearch = {
  readonly photo: PhotoPixels
  readonly holes: PhotoHoles
  /** The part of the bed's plane searched. */
  readonly area: BedArea
  readonly known: readonly KnownShape[]
  /** The bed's holes to look for screws in (`holesToSearch`). */
  readonly screwHoles: readonly Vec2[]
  /** The id of the kit whose clamps are looked for by their shape. */
  readonly kit: string
}

/** The bed as the photo shows it from above, and what the project does not have there. */
export type FoundObstacles = {
  readonly picture: BedPicture
  readonly registration: BedRegistration
  readonly obstacles: readonly BedObstacle[]
}

/** The side of a cell of the bed's picture, in millimetres. */
const CELL = 0.5

/** Finds the bed in the photo, then the obstacles on it; null when the bed is not certain. */
export function findObstacles({
  photo,
  holes: { holes, pins },
  area,
  known,
  screwHoles,
  kit: kitId,
}: ObstacleSearch): FoundObstacles | null {
  const registration = registerBed(photo, holes, pins)
  if (!registration) return null
  const picture = levelPhoto(photo, registration, area, CELL)
  const heads = bedHoles(
    [
      {
        photo,
        pixelOf: (point, z) => mapPoint(shifted(registration, z), point),
      },
    ],
    screwHoles
  )
  // A kit is not sent to a worker: it is found again by its id.
  const kit = FIXTURE_KITS.find(({ id }) => id === kitId)
  const clamps = kit ? clampMatches(picture, kit, CELL) : []
  const obstacles = screwObstacles(
    heads,
    bedObstacles(picture, registration, known, clamps)
  )
  return { picture, registration, obstacles }
}
