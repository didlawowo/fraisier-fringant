import { useTranslation } from "react-i18next"
import type { TFunction } from "i18next"
import { Lock, LockOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type {
  ArrangeDrag,
  ArrangePick,
} from "@/components/workspace/bed-viewer"
import { clampHandle } from "@/components/workspace/viewer/clamp-interaction"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import type { Vec2 } from "@/domain/geometry/frame"
import { MOVE_AXES_LABELS } from "@/domain/plate/setup-items"
import type { SetupItem } from "@/domain/plate/setup-items"
import { toMicrometre } from "@/domain/primitives"
import { screwRole } from "@/domain/plate/stock-stops"
import type { ScrewRole } from "@/domain/plate/stock-stops"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { useBedPicture } from "@/features/bed-photo/bed-picture"
import type { Operation } from "@/domain/operations/operation"
import {
  PROBE_3D_CORNER_LABELS,
  findsCorner,
} from "@/domain/probing/tasks/origin/params"
import { shownNumber, shownText } from "@/i18n/renderer"
import { cutoutName } from "../stock/cutout-name"
import { useArrange, useArrangeDrag, useCutoutDrag } from "./arrange-state"
import type {
  ArrangeState,
  ArrangeTarget,
  OperationPicking,
} from "./arrange-state"
import { clampHolesOn } from "./clamp-holes"
import { lockToggleCopy, toggleLock } from "./use-arrange-events"

const signed = (value: number) => {
  const rounded = toMicrometre(value)
  return rounded > 0 ? `+${shownNumber(rounded)}` : shownNumber(rounded)
}

/** How far a drag has gone: the axes it moves along, and what it snapped to. */
function dragText(
  t: TFunction<"prepare">,
  { delta, snappedTo, angle }: ArrangeDrag
) {
  if (angle !== undefined)
    return t("arrange.hint.turned", { angle: shownNumber(angle, 1) })
  const moved = (["X", "Y", "Z"] as const)
    .map((axis, index) => `${axis} ${signed(delta[index])}`)
    .join(", ")
  return snappedTo
    ? t("arrange.hint.dragSnapped", {
        moved,
        snappedTo: shownText(snappedTo),
      })
    : t("arrange.hint.drag", { moved })
}

/** What a screw does on the bed: a stop a piece rests against, or one that touches none. */
export function screwRoleText(t: TFunction<"prepare">, role: ScrewRole) {
  if (role.unidentified) return t(`arrange.smallObject.${role.kind}`)
  if (role.kind === "stop") return t("arrange.screw.stop")
  if (role.kind === "covered") return t("arrange.screw.covered")
  if (role.gap === null) return t("arrange.screw.alone")
  return t("arrange.screw.apart", { gap: shownNumber(role.gap, 1) })
}

/** How a free clamp moves: turned too, by the handle it has on a screw. */
function clampText(
  t: TFunction<"prepare">,
  clamp: FixtureInstance,
  holes: readonly Vec2[]
) {
  return clampHandle(clamp, holes)
    ? t("arrange.hint.dragClamp")
    : t("arrange.hint.looseClamp")
}

function hintText(
  t: TFunction<"prepare">,
  item: SetupItem,
  state: ArrangeState,
  pick: ArrangePick,
  drag: ArrangeDrag | null,
  /** What a clamp can do; null for anything else. */
  clamp: string | null,
  role: ScrewRole | null
) {
  if (item.fixed) return shownText(item.fixed)
  if (drag) return <span className="font-numeric">{dragText(t, drag)}</span>
  if (!state.moving) {
    if (role) return screwRoleText(t, role)
    if (clamp) return clamp
    return item.ref.kind === "stock" && !item.locked
      ? t("arrange.hint.dragStock")
      : t("arrange.hint.moveTool")
  }
  if (pick.from)
    return t("arrange.hint.clickToPoint", {
      label: shownText(pick.from.label),
    })
  if (pick.notice === "pick-own-point")
    return t("arrange.hint.pickOwnPoint", {
      name: shownText(item.name),
    })
  const along = shownText(MOVE_AXES_LABELS[state.axes])
  const snapping = state.snap ? t("arrange.hint.snapping") : ""
  return t("arrange.hint.dragAlong", { axes: along, snapping })
}

/** What a point picked for a probing strategy snaps to (`pickTargets`). */
function snapTargets(t: TFunction<"prepare">, strategy: string) {
  switch (strategy) {
    case "outside-corner":
      return t("arrange.picking.targets.outerCorners")
    case "inside-corner":
      return t("arrange.picking.targets.innerCorners")
    case "pocket-center":
      return t("arrange.picking.targets.holeCentres")
    case "boss-center":
      return t("arrange.picking.targets.centres")
    default:
      return t("arrange.picking.targets.cornersAndCentres")
  }
}

/** What a click picks for an operation: where it starts, or which edges it traces. */
function pickingText(
  t: TFunction<"prepare">,
  kind: OperationPicking["kind"],
  operation: Operation | null
) {
  if (kind === "edges") return t("arrange.picking.edges")
  if (kind === "parts") return t("arrange.picking.parts")
  const source = operation?.source
  const snapping = t("arrange.picking.snapping", {
    targets: snapTargets(t, source?.kind === "probing" ? source.strategy : ""),
  })
  if (source?.kind === "probing" && source.task === "origin") {
    const { routine, corner } = source.params
    // A corner snapped to is the one probed; a free pick probes the corner the operation has.
    return findsCorner(routine)
      ? t("arrange.picking.corner", {
          snapping,
          corner: shownText(PROBE_3D_CORNER_LABELS[corner]).toLowerCase(),
        })
      : t("arrange.picking.centre", { snapping })
  }
  const what =
    source?.kind === "probing" && source.task === "grid"
      ? t("arrange.picking.gridStart")
      : t("arrange.picking.touch")
  return t("arrange.picking.click", { what, snapping })
}

/** What is selected in the viewer, and what clicking and dragging will do with it. */
export function ArrangeHint({
  target,
  pick,
}: {
  target: ArrangeTarget | null
  pick: ArrangePick
}) {
  const { t } = useTranslation("prepare")
  const state = useArrange()
  const drag = useArrangeDrag()
  const { picking } = state
  const operation = useWorkspace(
    (workspace) =>
      (picking &&
        workspace.plates
          .find(({ id }) => id === picking.plateId)
          ?.operations.find(({ id }) => id === picking.operationId)) ??
      null
  )
  const workspaceStore = useWorkspaceStore()
  const plates = useWorkspace((workspace) => workspace.plates)
  const { oneBed } = useBedPicture()
  const ref = target?.item.ref
  const fixture =
    ref?.kind === "fixture"
      ? target?.plate.setup.fixtures.find(({ id }) => id === ref.id)
      : undefined
  const clamp =
    fixture?.definition.kind === "clamp" && target
      ? clampText(
          t,
          fixture,
          clampHolesOn(plates, oneBed, target.plate.id, fixture.id)?.holes ?? []
        )
      : null
  const role =
    fixture && target
      ? screwRole(fixture, oneBed ? plates : [target.plate])
      : null
  if (picking)
    return (
      <Card
        size="sm"
        className="pointer-events-none absolute bottom-4 left-1/2 z-10 w-md max-w-[calc(100%-140px)] -translate-x-1/2"
        aria-live="polite"
      >
        <CardHeader>
          <CardTitle>{operation?.name ?? t("arrange.pick")}</CardTitle>
          <CardDescription>
            {pickingText(t, picking.kind, operation)}
          </CardDescription>
        </CardHeader>
      </Card>
    )
  if (state.cutout) return <CutoutHint />
  if (!target) return null
  const locked = target.item.locked === true
  const lock = lockToggleCopy(t, locked)
  return (
    <Card
      size="sm"
      className="pointer-events-none absolute bottom-4 left-1/2 z-10 w-md max-w-[calc(100%-140px)] -translate-x-1/2"
      aria-live="polite"
    >
      <CardHeader>
        <CardTitle>{shownText(target.item.name)}</CardTitle>
        <CardDescription>
          {hintText(t, target.item, state, pick, drag, clamp, role)}
        </CardDescription>
        {target.item.locked !== null && (
          <CardAction className="pointer-events-auto">
            <Button
              variant="outline"
              size="sm"
              title={lock.description}
              onClick={() => toggleLock(workspaceStore, target)}
            >
              {locked ? (
                <LockOpen data-icon="inline-start" />
              ) : (
                <Lock data-icon="inline-start" />
              )}
              {lock.label}
            </Button>
          </CardAction>
        )}
      </CardHeader>
    </Card>
  )
}

/** The selected cutout: which one of its stock's, and its size, as a drag has it. */
function CutoutHint() {
  const { t } = useTranslation("prepare")
  const { cutout } = useArrange()
  const drag = useCutoutDrag()
  const saved = useWorkspace(
    (workspace) =>
      (cutout &&
        workspace.plates.find(({ id }) => id === cutout.plateId)?.setup.stock
          ?.cutouts?.[cutout.index]) ??
      null
  )
  if (!cutout || !saved) return null
  const shown =
    drag?.plateId === cutout.plateId && drag.index === cutout.index
      ? drag.cut
      : saved
  return (
    <Card
      size="sm"
      className="pointer-events-none absolute bottom-4 left-1/2 z-10 w-md max-w-[calc(100%-140px)] -translate-x-1/2"
      aria-live="polite"
    >
      <CardHeader>
        <CardTitle>{cutoutName(t, cutout.index)}</CardTitle>
        <CardDescription className="font-numeric">
          {t("arrange.hint.cutout", {
            width: shownNumber(shown.width, 1),
            depth: shownNumber(shown.depth, 1),
            x: shownNumber(shown.x, 1),
            y: shownNumber(shown.y, 1),
          })}
        </CardDescription>
      </CardHeader>
    </Card>
  )
}
