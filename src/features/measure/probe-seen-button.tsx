import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { probeWasSeen } from "./probe-check"

/** The user's word that the probe was looked at, without which nothing measures again. */
export function ProbeSeenButton() {
  const { t } = useTranslation("measure")
  return (
    <Button
      size="sm"
      className="h-auto whitespace-normal"
      onClick={probeWasSeen}
    >
      <Check data-icon="inline-start" />
      {t("after.probeSeen")}
    </Button>
  )
}
