import { useState } from "react"
import { useTranslation } from "react-i18next"
import { ArrowLeft, Box } from "lucide-react"
import {
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { partSpots } from "@/domain/cutting/part/placement"
import {
  initialPart,
  placing,
  suggestedTool,
} from "@/domain/cutting/part/setup"
import type { PartFace, PartShape } from "@/domain/cutting/part/source"
import type { Rates } from "@/domain/cutting/contour-setup"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { ModelRecord } from "@/domain/models/model"
import { createOperation } from "@/domain/operations/operation"
import type { Tool } from "@/domain/tools/tool"
import { ToolSettings } from "@/features/contour/tool-settings"
import { AddModels, modelDetails } from "@/features/models/models-dialog"
import { useModelLibrary } from "@/features/models/model-queries"
import { SourceItem } from "@/features/prepare/add-operation/source-item"
import { useAddOperation } from "@/features/prepare/add-operation/use-add-operation"
import { FaceStep } from "./face-step"

/** A model of the Models library, or a file added to it now. */
function ModelStep({ onChosen }: { onChosen: (model: ModelRecord) => void }) {
  const { t } = useTranslation("models")
  const library = useModelLibrary()
  return (
    <div className="flex flex-col gap-3">
      <AddModels
        onAdded={(models) => {
          const first = models.at(0)
          if (first) onChosen(first)
        }}
      />
      {library.error && (
        <Alert variant="destructive">
          <AlertDescription>{library.error.message}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2" aria-label={t("dialog.region")}>
        {library.data?.map((model) => (
          <SourceItem
            key={model.id}
            icon={<Box />}
            title={model.name}
            description={modelDetails(t, model)}
            onSelect={() => onChosen(model)}
          />
        ))}
      </div>
    </div>
  )
}

type Chosen = {
  readonly model: ModelRecord
  readonly side: { readonly face: PartFace; readonly shape: PartShape } | null
}

/** Cuts a part from a model: which model, which face up, which tool; then it lies on the plate. */
export function AddPart({
  back,
  close,
}: {
  back: () => void
  close: () => void
}) {
  const { t } = useTranslation("prepare")
  const plate = useSelectedPlate()
  const tools = useWorkspace((state) => state.tools)
  const stock = plate?.setup.stock
  const add = useAddOperation()
  const [chosen, choose] = useState<Chosen | null>(null)
  const [full, setFull] = useState(false)
  if (!plate || !stock) return <p>{t("cut.stock")}</p>
  const side = chosen?.side
  function previous() {
    setFull(false)
    if (!chosen) back()
    else if (chosen.side) choose({ ...chosen, side: null })
    else choose(null)
  }
  function lay(tool: Tool, values: Rates) {
    if (!plate || !stock || !chosen || !side) return
    const { id, name } = chosen.model
    const source = initialPart(
      side.shape,
      { id, name, face: side.face },
      plate,
      stock,
      tool,
      values
    )
    const at = placing(plate, source, tool.id, null)
    const spot = partSpots(at.source, at.plate, kitForPlate(plate), tools).at(0)
    if (!spot) {
      setFull(true)
      return
    }
    const picked = new Map([[source.tool, tool.id]])
    const added = add({
      operation: createOperation(name, { ...source, ...spot }),
      preferredTools: picked,
      assignedTools: picked,
    })
    if (added) close()
  }
  const step = () => {
    if (!chosen)
      return <ModelStep onChosen={(model) => choose({ model, side: null })} />
    if (!side)
      return (
        <FaceStep
          model={chosen.model}
          stock={stock}
          onChosen={(face, shape) =>
            choose({ ...chosen, side: { face, shape } })
          }
        />
      )
    return (
      <>
        <ToolSettings
          current={suggestedTool(side.shape, plate, tools)}
          label={t("part.lay")}
          apply={lay}
        />
        {full && (
          <Alert variant="destructive">
            <AlertDescription>{t("part.noRoom")}</AlertDescription>
          </Alert>
        )}
      </>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      <Button variant="ghost" className="self-start" onClick={previous}>
        <ArrowLeft />
        {chosen ? t("part.back") : t("probing.allSources")}
      </Button>
      {step()}
    </div>
  )
}
