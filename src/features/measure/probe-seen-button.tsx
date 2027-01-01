import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { changeMeasure } from "./measure-store"
import type { Measure } from "./measure-store"

/** The user's word that the probe was looked at, without which nothing measures again. */
export function ProbeSeenButton({ measure }: { measure: Measure }) {
  const { t } = useTranslation("measure")
  return (
    <Button
      size="sm"
      className="h-auto whitespace-normal"
      onClick={() =>
        changeMeasure(measure.id, (state) => ({ ...state, probeSeen: true }))
      }
    >
      <Check data-icon="inline-start" />
      {t("after.probeSeen")}
    </Button>
  )
}
