import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { useJobView } from "@/features/job/use-job-view"
import { useFreshTelemetry } from "@/platform/machine"
import { probeWasSeen } from "./probe-check"

/** The user's word that the probe was looked at, without which nothing measures again. */
export function ProbeSeenButton() {
  const { t } = useTranslation("measure")
  const { kind } = useJobView()
  // A job goes on without the app that started it: the probe cannot be looked at yet.
  const telemetry = useFreshTelemetry()
  const working =
    (kind !== "idle" && kind !== "ended") ||
    (telemetry?.job != null && telemetry.state !== "Alarm")
  return (
    <Button
      size="sm"
      className="h-auto whitespace-normal"
      disabled={working}
      onClick={probeWasSeen}
    >
      <Check data-icon="inline-start" />
      {t(working ? "after.probeWorking" : "after.probeSeen")}
    </Button>
  )
}
