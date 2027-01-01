import { createAtom, useSelector } from "@tanstack/react-store"
import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ToolCard } from "@/components/workspace/tool-card"
import type { Operation } from "@/domain/operations/operation"
import { isProbeSlot } from "@/domain/tools/tool-table"
import { isProbe } from "@/domain/tools/tool"
import type { Tool } from "@/domain/tools/tool"
import { useMachineSnapshot } from "@/platform/machine"
import { shownNumber, shownText } from "@/i18n/renderer"
import type { JobActions } from "./job-hooks"
import { cutsStock, pauseKey } from "./job-view"
import type { JobT, JobViewOf, ToolRequest } from "./job-view"
import {
  MachineActionButton,
  StageCard,
  StopButton,
  PauseButton,
} from "./stage-card"

/** Product details worth checking against the tool in hand. */
function ToolDetails({ tool }: { tool: Tool }) {
  const { t } = useTranslation("job")
  const details = [
    { label: t("details.kind"), value: shownText(tool.kind) },
    { label: t("details.vendor"), value: tool.vendor },
    { label: t("details.product"), value: tool.productId },
    {
      label: t("details.material"),
      value: tool.material && shownText(tool.material),
    },
    { label: t("details.coating"), value: tool.coating },
    { label: t("details.notes"), value: tool.notes && shownText(tool.notes) },
  ].filter((detail) => !!detail.value)
  if (!details.length) return null
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
      {details.map((detail) => (
        <div key={detail.label} className="contents">
          <dt className="text-muted-foreground">{shownText(detail.label)}</dt>
          <dd className="min-w-0 break-words">{detail.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Why the plate's tool cannot be shown, when it cannot. */
function missingToolNote(
  request: ToolRequest,
  knownPlate: boolean,
  t: JobT
): string | null {
  if (!knownPlate) return t("toolChange.startedOutside")
  if (request.number === null) return t("toolChange.unknownNumber")
  if (!request.entry)
    return t("toolChange.notInTable", { number: request.number })
  if (!request.tool)
    return t("toolChange.noLibraryTool", { number: request.number })
  return null
}

const asksForProbe = ({ number, tool }: ToolRequest) =>
  tool ? isProbe(tool) : number !== null && isProbeSlot(number)

/** What giving up at the change gives up. */
function cancelLabel(session: JobViewOf<"waiting-tool">["session"]) {
  if (session?.measure !== undefined) return "cancelMeasure"
  if (session && !cutsStock(session.plate)) return "cancelProbing"
  return "cancelJob"
}

/**
 * What to look at before confirming: the probe or the cutter in the spindle. Nothing is listed
 * for a tool nobody can name, which may be either.
 */
function ToolChecks({ request }: { request: ToolRequest }) {
  const { t } = useTranslation("job")
  if (!request.tool && !asksForProbe(request)) return null
  const checks = asksForProbe(request)
    ? [
        t("toolChange.probeTight"),
        t("toolChange.probeClean"),
        t("toolChange.probeCable"),
      ]
    : [
        t("toolChange.probeStored"),
        t("toolChange.cutterTight"),
        t("toolChange.coverClosed"),
      ]
  return (
    <ul aria-label={t("toolChange.checks")} className="flex flex-col gap-2">
      {checks.map((check) => (
        <li key={check} className="flex items-start gap-2">
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
          {check}
        </li>
      ))}
    </ul>
  )
}

/** What the change is called: the probe, the cutter with its diameter, or any tool. */
function changeTitle(request: ToolRequest, t: JobT) {
  if (asksForProbe(request)) return t("toolChange.mountProbe")
  const { tool } = request
  if (!tool?.diameter) return t("toolChange.dialogTitle")
  return t("toolChange.mountCutter", {
    diameter: shownNumber(tool.diameter),
  })
}

/** The tool change whose dialog was dismissed, by `pauseKey`: it stays closed while the job waits there. */
const dismissedAtom = createAtom<string | null>(null)

/**
 * Asks to confirm a manual tool change once the machine waits for it: the tool to install and
 * the operation the job goes on with. Dismiss leaves the job waiting for Confirm installed.
 */
function ToolChangeDialog({
  view,
  slot,
  note,
  operation,
  actions,
}: {
  view: JobViewOf<"waiting-tool">
  slot: string | null
  note: string | null
  operation: Operation | null
  actions: JobActions
}) {
  const key = pauseKey(view.job, view.wait)
  const dismissed = useSelector(dismissedAtom) === key
  const { t } = useTranslation("job")
  const { tool } = view.request
  const probe = asksForProbe(view.request)
  return (
    <AlertDialog
      open={!dismissed}
      onOpenChange={(open) => {
        if (!open) dismissedAtom.set(() => key)
      }}
    >
      <AlertDialogContent className="max-h-[95vh] grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex flex-wrap gap-2">
          {actions.pause.reason ? (
            <AlertDialogCancel>{t("controls.pause")}</AlertDialogCancel>
          ) : (
            <PauseButton action={actions.pause} />
          )}
          <StopButton
            action={actions.stop}
            label={t(`toolChange.${cancelLabel(view.session)}`)}
          />
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>{changeTitle(view.request, t)}</AlertDialogTitle>
          </AlertDialogHeader>
          <ToolChecks request={view.request} />
          {tool && <ToolCard tool={tool} slotLabel={slot ?? undefined} />}
          {note && (
            <Alert>
              <AlertDescription>{note}</AlertDescription>
            </Alert>
          )}
          <AlertDialogDescription>
            {operation
              ? t("toolChange.resumesWith", { name: operation.name })
              : t("toolChange.resumes")}
          </AlertDialogDescription>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("toolChange.dismiss")}</AlertDialogCancel>
          <MachineActionButton
            action={actions.confirmToolChange}
            label={t(
              probe ? "toolChange.probeInPlace" : "toolChange.cutterInPlace"
            )}
            pendingLabel={t("toolChange.confirming")}
            variant="default"
            icon={null}
          />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * A manual tool change: which tool to install, confirmed in a dialog as the machine starts
 * waiting, or later in the job's toolbar.
 */
export function ToolChangePrompt({
  view,
  operation,
  actions,
}: {
  view: JobViewOf<"waiting-tool">
  /** The operation the job goes on with after the change; null when unknown. */
  operation: Operation | null
  actions: JobActions
}) {
  const { t } = useTranslation("job")
  const { features } = useMachineSnapshot()
  const atc = features?.atc === true
  const { request } = view
  const slot = request.number === null ? null : `T${request.number}`
  const note = missingToolNote(request, view.session !== null, t)
  return (
    <>
      <StageCard
        title={
          slot ? t("toolChange.install", { slot }) : t("toolChange.changeTool")
        }
        description={
          atc ? t("toolChange.atcWaiting") : t("toolChange.manualWaiting")
        }
      >
        {request.tool && (
          <>
            <ToolCard tool={request.tool} slotLabel={slot ?? undefined} />
            <ToolDetails tool={request.tool} />
          </>
        )}
        {!atc && <ToolChecks request={request} />}
        {note && (
          <Alert>
            <AlertDescription>{note}</AlertDescription>
          </Alert>
        )}
      </StageCard>
      {/* On tool-changer machines, confirming would loosen the tool instead. */}
      {!atc && (
        <ToolChangeDialog
          view={view}
          slot={slot}
          note={note}
          operation={operation}
          actions={actions}
        />
      )}
    </>
  )
}
