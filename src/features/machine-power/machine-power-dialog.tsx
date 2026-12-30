import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FieldError } from "@/components/ui/field"
import { powerOffVerdict } from "@/domain/machine-power/verdict"
import { shownText } from "@/i18n/renderer"
import type {
  PowerAction,
  PowerOutcome,
} from "@/platform/contract/machine-power"
import { useMachineSnapshot } from "@/platform/machine"
import { useMachinePower, useRunMachinePower } from "@/platform/machine-power"

function Frame({
  title,
  children,
  footer,
}: {
  title: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        {children}
      </AlertDialogHeader>
      {footer && <AlertDialogFooter>{footer}</AlertDialogFooter>}
    </AlertDialogContent>
  )
}

/** How a command ended, by what the outlet reported after it. */
function Outcome({
  outcome,
  onTurnOn,
}: {
  outcome: PowerOutcome
  onTurnOn: () => void
}) {
  const { t } = useTranslation("shell")
  const { action, result, state, error } = outcome
  const close = <AlertDialogCancel>{t("power.close")}</AlertDialogCancel>
  if (result === "done")
    return (
      <Frame title={t(`power.done.${action}`)} footer={close}>
        <AlertDialogDescription>
          {t(action === "off" ? "power.done.offBody" : "power.done.onBody")}
        </AlertDialogDescription>
      </Frame>
    )
  const leftOff = result === "left-off"
  // The command to turn it off may have gone through without the outlet saying so.
  const maybeOff = action === "restart" && state !== "on"
  const bodyKey = () => {
    if (leftOff) return "power.failed.leftOffBody"
    if (maybeOff) return "power.failed.maybeOffBody"
    return "power.failed.unconfirmedBody"
  }
  return (
    <Frame
      title={t(
        leftOff ? "power.failed.leftOffTitle" : `power.failed.${action}Title`
      )}
      footer={
        <>
          {close}
          {maybeOff && (
            <AlertDialogAction onClick={onTurnOn}>
              {t("power.confirm.on.action")}
            </AlertDialogAction>
          )}
        </>
      }
    >
      <AlertDialogDescription>
        {t(bodyKey())} {t(`power.failed.state.${state ?? "unknown"}`)}
      </AlertDialogDescription>
      {error && <FieldError>{shownText(error)}</FieldError>}
    </Frame>
  )
}

/** The question before a command, with what the app knows of the machine now. */
function Question({
  action,
  onRun,
}: {
  action: PowerAction
  onRun: (acceptUnknown: boolean) => void
}) {
  const { t } = useTranslation("shell")
  const machine = useMachineSnapshot()
  const power = useMachinePower()
  const outlet = power?.configuration?.outletName ?? ""
  const verdict =
    action === "on"
      ? ({ kind: "clear" } as const)
      : powerOffVerdict(machine, Date.now())
  if (verdict.kind === "refused")
    return (
      <Frame
        title={t("power.refusedTitle")}
        footer={<AlertDialogCancel>{t("power.close")}</AlertDialogCancel>}
      >
        <AlertDialogDescription>
          {shownText(verdict.reason)}
        </AlertDialogDescription>
      </Frame>
    )
  return (
    <Frame
      title={t(`power.confirm.${action}.title`)}
      footer={
        <>
          <AlertDialogCancel>{t("power.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant={action === "on" ? "default" : "destructive"}
            onClick={() => onRun(verdict.kind === "unknown")}
          >
            {t(`power.confirm.${action}.action`)}
          </AlertDialogAction>
        </>
      }
    >
      {verdict.kind === "unknown" && (
        <FieldError>{shownText(verdict.reason)}</FieldError>
      )}
      <AlertDialogDescription>
        {t(`power.confirm.${action}.body`, { outlet })}
      </AlertDialogDescription>
    </Frame>
  )
}

/**
 * Asks before a command of the machine's outlet, then follows it to what the outlet reports. It
 * stays open while the command runs, which nothing can take back.
 */
export function MachinePowerDialog({
  action,
  onClose,
}: {
  action: PowerAction
  onClose: () => void
}) {
  const { t } = useTranslation("shell")
  const run = useRunMachinePower()
  const step = useMachinePower()?.step
  const content = () => {
    if (run.isPending)
      return (
        <Frame title={t("power.working")}>
          <AlertDialogDescription role="status">
            {step && t(`power.steps.${step}`)}
          </AlertDialogDescription>
        </Frame>
      )
    if (run.error)
      return (
        <Frame
          title={t("power.failed.refusedTitle")}
          footer={<AlertDialogCancel>{t("power.close")}</AlertDialogCancel>}
        >
          <AlertDialogDescription>
            {shownText(run.error.message)}
          </AlertDialogDescription>
        </Frame>
      )
    if (run.data)
      return (
        <Outcome
          outcome={run.data}
          onTurnOn={() => run.mutate({ action: "on", acceptUnknown: false })}
        />
      )
    return (
      <Question
        action={action}
        onRun={(acceptUnknown) => run.mutate({ action, acceptUnknown })}
      />
    )
  }
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !run.isPending) onClose()
      }}
    >
      {content()}
    </AlertDialog>
  )
}
