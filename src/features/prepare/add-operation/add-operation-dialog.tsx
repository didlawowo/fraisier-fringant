import { AddContour } from "@/features/contour/add-contour"
import { AddPart } from "@/features/part/add-part"
import {
  Scissors,
  ArrowLeft,
  CircuitBoard,
  Crosshair,
  Shapes,
} from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { FieldSet } from "@/components/ui/field"
import { ImporterView } from "@/features/pcb/importer"
import { AppDialog } from "@/features/shell/app-dialog"
import {
  ProbingSteps,
  useProbingDescription,
  useProbingReason,
} from "./probing-picker"
import { SourceItem } from "./source-item"

/** Built-in machining and probing sources for adding an operation. */
export function AddOperationDialog({
  preset,
  onClose,
}: {
  preset?: "pcb" | "contour"
  onClose: () => void
}) {
  const { t } = useTranslation("prepare")
  const probingDescription = useProbingDescription()
  const probingReason = useProbingReason()
  const [chosen, choose] = useState<
    "pcb" | "probing" | "contour" | "part" | null
  >(preset ?? null)
  if (chosen === "contour")
    return (
      <AppDialog title={t("cut.title")} onClose={onClose}>
        <AddContour back={() => choose(null)} close={onClose} />
      </AppDialog>
    )
  if (chosen === "part")
    return (
      <AppDialog title={t("part.title")} width="wide" onClose={onClose}>
        <AddPart back={() => choose(null)} close={onClose} />
      </AppDialog>
    )
  if (chosen === "probing")
    return (
      <AppDialog title={t("probing.title")} width="wide" onClose={onClose}>
        <ProbingSteps onAdded={onClose} onBack={() => choose(null)} />
      </AppDialog>
    )
  if (chosen === "pcb")
    return (
      <AppDialog title={t("toolbar.pcb")} width="wide" onClose={onClose}>
        <div className="flex flex-col gap-4">
          <Button
            variant="ghost"
            className="self-start"
            onClick={() => choose(null)}
          >
            <ArrowLeft />
            {t("probing.allSources")}
          </Button>
          <ImporterView onClose={onClose} />
        </div>
      </AppDialog>
    )
  return (
    <AppDialog title={t("addOperation.title")} width="wide" onClose={onClose}>
      <FieldSet>
        <SourceItem
          icon={<Scissors />}
          title={t("cut.title")}
          description={t("cut.shapes")}
          onSelect={() => choose("contour")}
        />
        <SourceItem
          icon={<Shapes />}
          title={t("part.title")}
          description={t("part.description")}
          onSelect={() => choose("part")}
        />
        <SourceItem
          icon={<CircuitBoard />}
          title={t("toolbar.pcb")}
          description={t("toolbar.pcbDescription")}
          onSelect={() => choose("pcb")}
        />
        <SourceItem
          icon={<Crosshair />}
          title={t("probing.title")}
          description={probingDescription}
          reason={probingReason}
          onSelect={() => choose("probing")}
        />
      </FieldSet>
    </AppDialog>
  )
}
