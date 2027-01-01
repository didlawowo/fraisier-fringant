import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Circle, RectangleHorizontal } from "lucide-react"
import {
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { createOperation } from "@/domain/operations/operation"
import {
  fittingTools,
  initialContour,
  startingTool,
} from "@/domain/cutting/contour-setup"
import type { Rates } from "@/domain/cutting/contour-setup"
import type { Tool } from "@/domain/tools/tool"
import { SourceItem } from "@/features/prepare/add-operation/source-item"
import { useAddOperation } from "@/features/prepare/add-operation/use-add-operation"
import { ToolSettings } from "./tool-settings"
import { usePlacedByPhoto } from "./use-placed-by-photo"

type Shape = "circle" | "rectangle"

export function AddContour({
  back,
  close,
}: {
  back: () => void
  close: () => void
}) {
  const { t } = useTranslation("prepare")
  const plate = useSelectedPlate()
  const stock = plate?.setup.stock
  const add = useAddOperation()
  const accuracy = usePlacedByPhoto(plate) ? t("cut.photo") : undefined
  const tools = useWorkspace((state) => state.tools)
  // The shape whose tool is to be chosen first, because none is known to suit the stock.
  const [kind, pick] = useState<Shape | null>(null)
  if (!plate || !stock) return <p>{t("cut.stock")}</p>
  const place = (shape: Shape, tool: Tool, values: Rates) => {
    const source = initialContour(plate, stock, shape, values)
    const bound = new Map([[source.tool, tool.id]])
    if (
      add({
        operation: createOperation(t(`cut.${shape}`), source),
        preferredTools: bound,
        assignedTools: bound,
      })
    )
      close()
  }
  const choose = (shape: Shape) => {
    const start = startingTool(tools, stock, shape)
    if (start) place(shape, start.tool, start.values)
    else pick(shape)
  }
  return (
    <div className="flex flex-col gap-3">
      <Button variant="ghost" onClick={() => (kind ? pick(null) : back())}>
        {t("probing.allSources")}
      </Button>
      {kind ? (
        <ToolSettings
          current={fittingTools(tools, stock, kind).at(0)}
          apply={(tool, values) => place(kind, tool, values)}
        />
      ) : (
        <>
          <SourceItem
            icon={<Circle />}
            title={t("cut.circle")}
            description={accuracy}
            onSelect={() => choose("circle")}
          />
          <SourceItem
            icon={<RectangleHorizontal />}
            title={t("cut.rectangle")}
            description={accuracy}
            onSelect={() => choose("rectangle")}
          />
        </>
      )}
    </div>
  )
}
