import { bedObstacles, levelPhoto } from "@/domain/fixtures/bed-obstacles"
import type { BedObstacle, KnownShape } from "@/domain/fixtures/bed-obstacles"
import type {
  BedArea,
  BedPicture,
  PhotoPixels,
} from "@/domain/fixtures/bed-photo"
import { registerBed } from "@/domain/fixtures/bed-registration"
import type { BedRegistration } from "@/domain/fixtures/bed-registration"
import type { PhotoHoles } from "@/domain/fixtures/fixture-kit"

/** What a photo taken by hand is searched with. */
export type ObstacleSearch = {
  readonly photo: PhotoPixels
  readonly holes: PhotoHoles
  /** The part of the bed's plane searched. */
  readonly area: BedArea
  readonly known: readonly KnownShape[]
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
}: ObstacleSearch): FoundObstacles | null {
  const registration = registerBed(photo, holes, pins)
  if (!registration) return null
  const picture = levelPhoto(photo, registration, area, CELL)
  const obstacles = bedObstacles(picture, registration, known)
  return { picture, registration, obstacles }
}
