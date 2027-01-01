import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { BedViewer } from "@/components/workspace/bed-viewer"
import { compilePlate } from "@/domain/compile/compile"
import { plateLabel } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import type { ProjectVersion } from "@/domain/workspace/versions"
import { stockLabel } from "@/features/prepare/stock/stock-label"
import { AppDialog } from "@/features/shell/app-dialog"
import { toViewerPlate } from "@/features/viewer/viewer-plate"
import {
  ViewerToolbar,
  useViewerCamera,
} from "@/features/viewer/viewer-toolbar"
import { useVisualStyle } from "@/features/viewer/visual-style"
import { shownNumber, shownText } from "@/i18n/renderer"

/** A kept version's bed, pieces and operations, to look at: nothing here changes the work. */
export function StepView({
  version,
  onBack,
  onClose,
}: {
  version: ProjectVersion
  onBack: () => void
  onClose: () => void
}) {
  const { t, i18n } = useTranslation("history")
  const tools = useWorkspace((state) => state.tools)
  const camera = useViewerCamera()
  const [style] = useVisualStyle()
  const [plateId, setPlateId] = useState(version.plates.at(0)?.id ?? null)
  const plates = useMemo(
    () =>
      version.plates.map((plate) =>
        toViewerPlate(plate, compilePlate(plate, tools), tools)
      ),
    [version, tools]
  )
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
  })
  return (
    <AppDialog
      title={t("lookTitle", { name: version.name })}
      description={t("lookDescription", {
        date: date.format(version.createdAt),
      })}
      width="photo"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onBack}>
            {t("lookBack")}
          </Button>
          <Button onClick={onClose}>{t("lookClose")}</Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
        <div className="relative h-[calc(92vh-12rem)] min-w-0 overflow-hidden">
          <BedViewer
            plates={plates}
            selectedPlateId={plateId}
            onSelectPlate={setPlateId}
            showRapids={false}
            showStock
            view={camera.view}
            viewLocked={camera.locked}
            sharedBed={camera.oneBed}
            style={style}
            resetKey={camera.resetKey}
            zoom={camera.zoom}
            onZoomChange={camera.setZoom}
          />
          <ViewerToolbar camera={camera} />
        </div>
        <ul className="flex flex-col gap-4">
          {version.plates.map((plate, index) => (
            <li key={plate.id}>
              <PieceFacts plate={plate} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </AppDialog>
  )
}

/** A plate's material, size and operations. */
function PieceFacts({ plate, index }: { plate: Plate; index: number }) {
  const { t } = useTranslation("history")
  const { t: tPrepare } = useTranslation("prepare")
  const { stock } = plate.setup
  return (
    <section className="flex flex-col gap-1 text-sm">
      <h3 className="truncate font-medium">
        {shownText(plateLabel(plate, index))}
      </h3>
      {stock ? (
        <p>
          {stockLabel(tPrepare, stock)}{" "}
          <span className="font-numeric">
            {[stock.width, stock.depth, stock.height]
              .map((value) => shownNumber(value, 2))
              .join(" × ")}
          </span>{" "}
          mm
        </p>
      ) : (
        <p>{t("noStock")}</p>
      )}
      {plate.operations.length ? (
        <ol className="text-muted-foreground">
          {plate.operations.map((operation) => (
            <li key={operation.id} className="truncate">
              {shownText(operation.name)}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground">{t("noOperations")}</p>
      )}
    </section>
  )
}
