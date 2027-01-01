import { useTranslation } from "react-i18next"
import { Camera, Cable, CircleStop, Shapes } from "lucide-react"
import { isEmptyPlaceholder } from "@/app/workspace/defaults"
import {
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { isBedKind, isMatteKind } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { useBedPicture } from "@/features/bed-photo/bed-picture"
import { usePhotographBed } from "@/features/bed-photo/use-photograph-bed"
import { openDialog } from "@/features/shell/dialogs"
import { shownText } from "@/i18n/renderer"
import { useMachineSnapshot } from "@/platform/machine"
import { useAddPlate } from "./plate-tree/use-add-plate"

/** Whether a fixture is the bed itself or a board on it, which a new project starts with. */
const isBase = ({ definition: { kind } }: FixtureInstance) =>
  isBedKind(kind) || isMatteKind(kind)

/** Whether nothing was put on the bed yet: no stock, screw, clamp, operation or photo of it. */
export function useEmptyBed() {
  const { picture } = useBedPicture()
  const untouched = useWorkspace((state) =>
    state.plates.every(
      (plate) =>
        isEmptyPlaceholder(plate) &&
        plate.setup.stock === null &&
        plate.setup.fixtures.every((item) => !item.enabled || isBase(item))
    )
  )
  return untouched && picture === null
}

/** What a new project begins with: a photo of the bed, or pieces placed without one. */
export function StartInvite() {
  const { t } = useTranslation("prepare")
  const plate = useSelectedPlate()
  const photo = usePhotographBed()
  const addPlate = useAddPlate()
  const { connection } = useMachineSnapshot()
  return (
    <Empty className="flex-none">
      <EmptyHeader>
        <EmptyTitle>{t("start.title")}</EmptyTitle>
        <EmptyDescription>{t("start.description")}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          size="lg"
          className="w-full"
          disabled={photo.reason !== null}
          onClick={photo.run}
        >
          {photo.shooting ? (
            <CircleStop data-icon="inline-start" />
          ) : (
            <Camera data-icon="inline-start" />
          )}
          {photo.shooting ? t("bedPhoto.stop") : t("toolbar.photographBed")}
        </Button>
        {photo.reason !== null && (
          <EmptyDescription>{shownText(photo.reason)}</EmptyDescription>
        )}
        {!connection.device && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => openDialog({ kind: "device" })}
          >
            <Cable data-icon="inline-start" />
            {t("start.connect")}
          </Button>
        )}
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            if (plate) openDialog({ kind: "stock", plateId: plate.id })
            else addPlate()
          }}
        >
          <Shapes data-icon="inline-start" />
          {t("start.withoutPhoto")}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
