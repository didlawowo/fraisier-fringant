import { useSyncExternalStore } from "react"
import { bedPositionOf } from "@/app/workspace/machine-program"
import { useWorkspace } from "@/app/workspace/workspace-context"
import type { Plate } from "@/domain/plate/plate"
import { stockTurned } from "@/domain/plate/stock-turn"
import type { Survey } from "@/domain/probing/survey"
import {
  IN_PLACE,
  measuredInPlace,
} from "@/domain/probing/tasks/measure/in-place"
import { cornerInward } from "@/domain/probing/tasks/origin/params"
import {
  foundPosition,
  originResult,
} from "@/domain/probing/tasks/origin/result"
import { useBedPicture } from "@/features/bed-photo/bed-picture"
import { recordOf, watchRecord } from "@/formats/project/measure-record"

/**
 * Whether an Outside corner of a finished probing found the stock's corner where it lies now. A
 * simulated one does not count: it finds the stock wherever the project puts it.
 */
function cornerInPlace(
  plate: Plate,
  { source, outcome, fault, groups }: Survey
) {
  const { stock, stockAnchor, stockTurn } = plate.setup
  if (source !== "controller") return false
  if (!stock || outcome !== "completed" || fault !== null) return false
  return groups.some(({ routine, points }) => {
    if (routine?.params.routine !== "outside-corner" || !routine.diameter)
      return false
    const found = foundPosition(
      originResult(routine.params, routine.diameter, points)
    )
    const bed = found && bedPositionOf(plate, [found[0], found[1], 0])
    if (!bed) return false
    const [inX, inY] = cornerInward(routine.params.corner)
    const corner = stockTurned({ stock, stockAnchor, stockTurn })([
      inX === 1 ? stockAnchor[0] : stockAnchor[0] + stock.width,
      inY === 1 ? stockAnchor[1] : stockAnchor[1] + stock.depth,
    ])
    return corner.every((at, axis) => Math.abs(at - bed[axis]) <= IN_PLACE)
  })
}

/**
 * Whether only the bed's photo tells where the plate's stock lies: there is a photo, and no
 * probing found the stock where it is now.
 */
export function usePlacedByPhoto(plate: Plate | null): boolean {
  const profile = useWorkspace((state) => state.project.profile)
  const record = useSyncExternalStore(watchRecord, () => recordOf(profile))
  const { picture } = useBedPicture()
  if (!plate || !picture) return false
  if (record && measuredInPlace(plate, record.checkpoint, record.ball))
    return false
  return !plate.surveys?.some((survey) => cornerInPlace(plate, survey))
}
