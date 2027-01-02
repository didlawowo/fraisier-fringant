import { useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "@/components/ui/toast"
import { log } from "@/app/errors/log"
import {
  useSelectedPlate,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { knownShapes } from "@/domain/fixtures/bed-obstacles"
import type { PhotoPixels } from "@/domain/fixtures/bed-photo"
import { holesToSearch } from "@/domain/fixtures/bed-screws"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { currentDialog, openDialog } from "@/features/shell/dialogs"
import type { FoundObstacles, ObstacleSearch } from "./find-obstacles"

/** The longer side a photo is read at, in pixels: finer than the bed's picture needs. */
const LONGEST = 2400

/** A photo's pixels, upright, or null when the browser cannot read its format. */
async function readPhoto(file: File): Promise<PhotoPixels | null> {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return null
  const by = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * by)
  const height = Math.round(bitmap.height * by)
  const context = new OffscreenCanvas(width, height).getContext("2d")
  if (!context) throw new Error("No 2D canvas to decode the photo in.")
  context.imageSmoothingQuality = "high"
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return { width, height, data: context.getImageData(0, 0, width, height).data }
}

/** Searches off the main thread: finding the bed takes some seconds. */
function search(request: ObstacleSearch) {
  const worker = new Worker(new URL("./obstacles-worker.ts", import.meta.url), {
    type: "module",
    name: "Bed obstacles",
  })
  return new Promise<FoundObstacles | null>((resolve, reject) => {
    worker.addEventListener("message", ({ data }) => resolve(data))
    worker.addEventListener("error", ({ message }) =>
      reject(new Error(message || "The obstacle search could not start."))
    )
    worker.postMessage(request)
  }).finally(() => worker.terminate())
}

/**
 * Finds what stands on the selected plate's bed that the project does not have, in a photo the
 * user took from above, and opens it to be checked. The photo stays on this computer and is not
 * kept. Nothing moves on the machine.
 */
export function useFindObstacles() {
  const { t } = useTranslation("prepare")
  const plate = useSelectedPlate()
  const workspace = useWorkspaceStore()
  const [searching, setSearching] = useState(false)
  const kit = plate ? kitForPlate(plate) : null
  const holes = plate && kit ? kit.photoHoles(plate.setup.fixtures) : null

  const reason = (() => {
    if (searching) return t("bedObstacles.searching")
    if (!plate) return t("bedObstacles.noPlate")
    return holes ? null : t("bedObstacles.noHoles")
  })()

  const run = async (file: File) => {
    if (!plate || !kit || !holes) return
    const { plates } = workspace.state
    setSearching(true)
    try {
      const photo = await readPhoto(file)
      if (!photo) {
        toast.error(t("bedObstacles.unreadable"))
        return
      }
      const { min, max } = kit.bed.bounds
      const { deviceId } = plate.setup
      const onBed = plates.filter(
        ({ id, example, setup }) =>
          id === plate.id || (!example && setup.deviceId === deviceId)
      )
      const found = await search({
        photo,
        holes,
        area: { min: [min[0], min[1]], max: [max[0], max[1]] },
        known: knownShapes(onBed),
        screwHoles: holesToSearch(kit, onBed),
        kit: kit.id,
      })
      if (!found) {
        toast.error(t("bedObstacles.notFound"))
        return
      }
      /** Shows the result, once no other dialog is open, unless the project changed since. */
      const show = () => {
        // What is known of the bed searched may have moved.
        if (workspace.state.plates !== plates) {
          toast.error(t("bedObstacles.changed"))
          return
        }
        if (!currentDialog()) {
          openDialog({ kind: "bed-obstacles", plateId: plate.id, found })
          return
        }
        toast.success(t("bedObstacles.ready"), {
          duration: Infinity,
          action: { label: t("bedObstacles.show"), onClick: show },
        })
      }
      show()
    } catch (error) {
      log.error("Finding the obstacles on the bed failed", error)
      toast.error(t("bedObstacles.searchFailed"))
    } finally {
      setSearching(false)
    }
  }
  return { reason, searching, find: (file: File) => void run(file) }
}
