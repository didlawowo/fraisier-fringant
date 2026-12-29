import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Circle, RectangleHorizontal } from "lucide-react"
import { useSelectedPlate } from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { createOperation } from "@/domain/operations/operation"
import { initialContour } from "@/domain/cutting/contour-setup"
import { SourceItem } from "@/features/prepare/add-operation/source-item"
import { useAddOperation } from "@/features/prepare/add-operation/use-add-operation"
import { ToolSettings } from "./tool-settings"
import { usePlacedByPhoto } from "./use-placed-by-photo"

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
  const [kind, pick] = useState<"circle" | "rectangle" | null>(null)
  if (!plate || !stock || plate.example) return <p>{t("cut.stock")}</p>
  return (
    <div className="flex flex-col gap-3">
      <Button variant="ghost" onClick={() => (kind ? pick(null) : back())}>
        {t("probing.allSources")}
      </Button>
      {kind ? (
        <ToolSettings
          apply={(tool, values) => {
            const source = initialContour(plate, stock, kind, values)
            const tools = new Map([[source.tool, tool.id]])
            if (
              add({
                operation: createOperation(t(`cut.${kind}`), source),
                preferredTools: tools,
                assignedTools: tools,
              })
            )
              close()
          }}
        />
      ) : (
        <>
          <SourceItem
            icon={<Circle />}
            title={t("cut.circle")}
            description={accuracy}
            onSelect={() => pick("circle")}
          />
          <SourceItem
            icon={<RectangleHorizontal />}
            title={t("cut.rectangle")}
            description={accuracy}
            onSelect={() => pick("rectangle")}
          />
        </>
      )}
    </div>
  )
}
