import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "@/components/ui/toast"
import { useWorkspaceStore } from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import {
  isStockSized,
  obstacleFixture,
  standOf,
  turnedCorners,
} from "@/domain/fixtures/bed-obstacles"
import type { BedObstacle } from "@/domain/fixtures/bed-obstacles"
import type { PlanePoint } from "@/domain/fixtures/bed-photo"
import { photoScrew } from "@/domain/fixtures/bed-screws"
import { gapBetween } from "@/domain/geometry/convex"
import { formatMillimetres } from "@/domain/geometry/millimetres"
import { AppDialog } from "@/features/shell/app-dialog"
import { AnnotatedPhoto, letterOf } from "./annotated-photo"
import type { FoundObstacles } from "./find-obstacles"

type Choice = {
  readonly obstacle: BedObstacle
  readonly taken: boolean
  readonly byHand: boolean
}

/** The side of an obstacle added by a click, in mm: about a screw's head. */
const BY_HAND = 14
/** The confidence under which an obstacle hardly shows. */
const DOUBTFUL = 0.6

/**
 * What a photo shows on the bed that the project does not have, checked on the photo: each
 * becomes a fixture of the plate, which Probe clear keeps the probe away from until it is locked
 * or deleted.
 */
export function BedObstaclesDialog({
  plateId,
  found: { picture, registration, obstacles },
  onClose,
}: {
  plateId: string
  found: FoundObstacles
  onClose: () => void
}) {
  const { t } = useTranslation("prepare")
  const id = useId()
  const workspace = useWorkspaceStore()
  const [choices, setChoices] = useState<readonly Choice[]>(() =>
    obstacles.map((obstacle) => ({
      obstacle,
      // As on the machine's photo, a hole not seen may well be empty: the user has to look.
      taken: !obstacle.hidden && !isStockSized(obstacle) && !onStock(obstacle),
      byHand: false,
    }))
  )
  /** Whether the hole a screw seems to be in is under something as wide as a piece. */
  function onStock({ hole }: BedObstacle) {
    return obstacles.some(
      (other) =>
        hole &&
        isStockSized(other) &&
        gapBetween([hole], turnedCorners(other.area)) <= 0
    )
  }
  const taken = choices.filter((choice) => choice.taken)
  const take = (index: number, value: boolean) =>
    setChoices((all) =>
      all.map((choice, at) =>
        at === index ? { ...choice, taken: value } : choice
      )
    )
  const add = ([x, y]: PlanePoint) => {
    const area = {
      centre: [x, y],
      length: BY_HAND,
      width: BY_HAND,
      angle: 0,
    } as const
    const obstacle: BedObstacle = {
      area,
      stand: standOf(area, registration),
      surface: BY_HAND * BY_HAND,
      confidence: 1,
    }
    setChoices((all) => [...all, { obstacle, taken: true, byHand: true }])
  }
  const remark = ({ obstacle, byHand }: Choice) => {
    if (byHand) return t("bedObstacles.added")
    if (isStockSized(obstacle)) return t("bedObstacles.stock")
    if (obstacle.hidden) return t("bedObstacles.screwHidden")
    if (onStock(obstacle)) return t("bedObstacles.onStock")
    if (obstacle.hole) return t("bedObstacles.screwSeen")
    return obstacle.confidence < DOUBTFUL
      ? t("bedObstacles.doubtful")
      : t("bedObstacles.clear")
  }
  const apply = () => {
    const result = workspace.dispatch({
      type: "batch",
      commands: taken.map(({ obstacle }) => ({
        type: "fixture.add",
        plateId,
        fixture: obstacle.hole
          ? photoScrew(obstacle.hole, t("bedObstacles.screwName"))
          : obstacleFixture(obstacle, t("bedObstacles.name")),
      })),
    })
    if (!result.ok) {
      toast.error(t("bedObstacles.failed"), { description: result.error })
      return
    }
    onClose()
    toast.success(t("bedObstacles.done", { count: taken.length }), {
      description: t("bedObstacles.next"),
    })
  }
  const placeText = ({ area }: BedObstacle) => {
    const tenth = (value: number) =>
      formatMillimetres(Math.round(value * 10) / 10)
    return t("bedObstacles.place", {
      size: `${tenth(area.length)} × ${tenth(area.width)}`,
      x: tenth(area.centre[0]),
      y: tenth(area.centre[1]),
    })
  }
  return (
    <AppDialog
      title={t("bedObstacles.title")}
      description={t("bedObstacles.description")}
      width="photo"
      onClose={onClose}
      footer={
        <Button type="button" disabled={!taken.length} onClick={apply}>
          {t("bedObstacles.apply", { count: taken.length })}
        </Button>
      }
    >
      <div className="grid grid-cols-[min(60%,calc(92vh-12rem))_minmax(0,1fr)] gap-6">
        <div className="sticky top-0 self-start">
          <AnnotatedPhoto
            plane={picture}
            pieces={[]}
            clamps={[]}
            obstacles={choices.map((choice, index) => ({
              item: choice.obstacle.area,
              name: letterOf(index),
              taken: choice.taken,
              wide: isStockSized(choice.obstacle),
              onPick: () => take(index, !choice.taken),
            }))}
            onAdd={add}
          />
        </div>
        <FieldSet>
          <FieldLegend>{t("bedObstacles.list")}</FieldLegend>
          <FieldDescription>
            {!choices.length && `${t("bedObstacles.none")} `}
            {t("bedObstacles.unseen")}
          </FieldDescription>
          {choices.map((choice, index) => (
            <Field key={index} orientation="horizontal">
              <Checkbox
                id={`${id}-${index}`}
                checked={choice.taken}
                onCheckedChange={(checked) => take(index, checked)}
              />
              <FieldContent>
                <FieldLabel htmlFor={`${id}-${index}`}>
                  {t(
                    choice.obstacle.hole
                      ? "bedObstacles.screw"
                      : "bedObstacles.item",
                    { letter: letterOf(index) }
                  )}
                </FieldLabel>
                <FieldDescription>
                  <span className="font-numeric">
                    {placeText(choice.obstacle)}
                  </span>
                </FieldDescription>
                <FieldDescription>{remark(choice)}</FieldDescription>
              </FieldContent>
            </Field>
          ))}
        </FieldSet>
      </div>
    </AppDialog>
  )
}
