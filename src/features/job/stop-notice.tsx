import { useTranslation } from "react-i18next"
import { LockOpen } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toast } from "@/components/ui/toast"
import { UNLOCK, alarmCode } from "@/domain/diagnosis/rules"
import { kitForDevice } from "@/domain/fixtures/catalog"
import { rulesOf } from "@/domain/rules/rules"
import { shownText } from "@/i18n/renderer"
import { runRules } from "@/machine/contract"
import {
  useFreshTelemetry,
  useMachineCommand,
  useMachineSnapshot,
} from "@/platform/machine"
import { availabilityReason } from "./job-hooks"
import type { JobView } from "./job-view"
import { MachineActionButton } from "./stage-card"
import { useStopAlarm } from "./use-job-follow"

/**
 * The alarm the user's own Stop left the machine in, as the diagnosis words it; null when the
 * machine has anything else to say, which its diagnosis then shows as the fault it is.
 */
export function useStopFinding(view: JobView) {
  const { connection, lockout } = useMachineSnapshot()
  const telemetry = useFreshTelemetry()
  const stop = useStopAlarm()
  const model = connection.device?.model
  const kit = (model && kitForDevice(model)) || null
  if (view.kind !== "ended" || view.outcome !== "stopped") return null
  const evidence = {
    telemetry,
    lockout: lockout?.reason ?? null,
    kit,
    switches: null,
  }
  const code = alarmCode(evidence)
  if (code === null || stop?.jobId !== view.job.id || stop.alarm !== code)
    return null
  const failures = runRules(rulesOf("diagnosis"), [evidence], {
    machine: kit?.id ?? "",
  })
  const [failure] = failures
  if (failures.length !== 1 || failure.rule.id !== "diagnosis/alarm")
    return null
  // Stop is cleared by unlocking: an alarm that takes more is something else.
  if (!failure.rule.fixes?.offer(failure).includes(UNLOCK)) return null
  const { title, problem } = failure.rule.explain(failure)
  return { title: title ?? failure.rule.label, problem }
}

/** A stop the user asked for: said first, then the machine's real state and what unlocks it. */
export function StopNotice({
  finding,
}: {
  finding: NonNullable<ReturnType<typeof useStopFinding>>
}) {
  const { t } = useTranslation("job")
  const { availability } = useMachineSnapshot()
  const command = useMachineCommand()
  return (
    <Alert>
      <AlertTitle>{t("stopNotice.title")}</AlertTitle>
      <AlertDescription className="flex flex-col gap-1 [&_p:not(:last-child)]:mb-0">
        <p>{t("stopNotice.locked")}</p>
        <p>
          {shownText(finding.title)}. {shownText(finding.problem)}
        </p>
        <div className="mt-1">
          <MachineActionButton
            action={{
              reason: availabilityReason(availability.unlock, t),
              pending: command.isPending,
              run: () =>
                command.mutate(
                  { type: "unlock" },
                  {
                    onSuccess: () =>
                      toast.success(shownText(UNLOCK.label), {
                        description: t("stopNotice.home"),
                      }),
                    onError: (error) => toast.error(error.message),
                  }
                ),
            }}
            label={shownText(UNLOCK.label)}
            size="sm"
            icon={<LockOpen data-icon="inline-start" />}
          />
        </div>
      </AlertDescription>
    </Alert>
  )
}
