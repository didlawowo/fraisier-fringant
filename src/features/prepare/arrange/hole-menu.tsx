import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
} from "@/components/ui/context-menu"
import { useWorkspaceStore } from "@/app/workspace/workspace-context"
import type { ArrangeHoleRequest } from "@/components/workspace/bed-viewer"
import { screwFixture } from "@/domain/fixtures/bed-screws"
import { clampSlot } from "@/domain/fixtures/clamp-slide"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import type { Plate } from "@/domain/plate/plate"
import { shownText } from "@/i18n/renderer"
import { clampOnHole } from "@/components/workspace/viewer/hole-interaction"
import { usePrepareSelection } from "../plate-tree/use-prepare-selection"
import {
  addInstanceToPlate,
  usePlateBedSetup,
} from "../fixtures/plate-fixtures"

/** The choices for a free bed hole clicked in the Prepare viewer. */
export function HoleMenu({
  request,
  plate,
  onClose,
}: {
  request: ArrangeHoleRequest
  plate: Plate
  onClose: () => void
}) {
  const { t } = useTranslation("prepare")
  const workspace = useWorkspaceStore()
  const selection = usePrepareSelection()
  const { definitions } = usePlateBedSetup(plate)
  const anchor = useMemo(
    () => ({
      getBoundingClientRect: () =>
        DOMRect.fromRect({ x: request.x, y: request.y, width: 0, height: 0 }),
    }),
    [request]
  )
  const add = (instance: FixtureInstance) => {
    if (!addInstanceToPlate(workspace, request.plateId, instance)) return
    selection.showPlateSetup(request.plateId, "fixtures")
    onClose()
  }
  // Only a clamp with a slot can be put on a hole: a bracket has its own place on the bed.
  const clamps = definitions.filter((definition) =>
    clampSlot(fixtureInstance(definition))
  )
  return (
    <ContextMenu
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <ContextMenuContent anchor={anchor} className="w-60">
        <ContextMenuGroup>
          <ContextMenuItem
            onClick={() =>
              add(screwFixture(request.hole, t("arrange.hole.screwName")))
            }
          >
            {t("arrange.hole.addScrew")}
          </ContextMenuItem>
          {clamps.map((definition) => (
            <ContextMenuItem
              key={definition.id}
              onClick={() =>
                add(clampOnHole(fixtureInstance(definition), request.hole))
              }
            >
              {t("arrange.hole.add", { name: shownText(definition.name) })}
            </ContextMenuItem>
          ))}
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
