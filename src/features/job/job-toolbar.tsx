import { useId } from "react"
import { useTranslation } from "react-i18next"
import { Play, Square, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Hint } from "@/components/workspace/hint"
import { useMachineSnapshot } from "@/platform/machine"
import type { JobActions, MachineAction } from "./job-hooks"
import { JobStatusBadge } from "./job-status-badge"
import type { JobT, JobView } from "./job-view"
import {
  MachineActionButton,
  PauseButton,
  ResumeButton,
  StopButton,
} from "./stage-card"

/** Stop, between two programs that run one after the other. */
export type StopBetween = {
  readonly label: string
  readonly run: () => void
}

/** The controls the job allows now: Run before it, then Pause, Resume and Stop, then Dismiss. */
function JobControls({
  view,
  actions,
  run,
  runLabel,
  between,
}: {
  view: JobView
  actions: JobActions
  run: MachineAction | null
  runLabel?: string
  between: StopBetween | null
}) {
  const { t } = useTranslation("job")
  const { features } = useMachineSnapshot()
  // No job runs, but the next one is on its way. Keep a disabled Run beside Stop
  // when the caller has one to explain why it cannot start.
  if (between && (view.kind === "idle" || view.kind === "ended"))
    return (
      <>
        {run && (
          <MachineActionButton
            action={run}
            label={runLabel ?? t("controls.run")}
            pendingLabel={t("controls.sending")}
            variant="default"
            icon={<Play data-icon="inline-start" />}
          />
        )}
        <Button variant="destructive" onClick={between.run}>
          <Square data-icon="inline-start" fill="currentColor" />
          {between.label}
        </Button>
      </>
    )
  switch (view.kind) {
    case "idle":
      if (!run) return null
      return (
        <MachineActionButton
          action={run}
          label={runLabel ?? t("controls.run")}
          pendingLabel={t("controls.sending")}
          variant="default"
          icon={<Play data-icon="inline-start" />}
        />
      )
    case "transferring":
    case "finishing":
      return <StopButton action={actions.stop} />
    case "running":
      return (
        <>
          <PauseButton action={actions.pause} />
          <StopButton action={actions.stop} />
        </>
      )
    case "waiting-tool":
      return (
        <>
          {/* On tool-changer machines, confirming would loosen the tool instead. */}
          {features?.atc !== true && (
            <MachineActionButton
              action={actions.confirmToolChange}
              label={t("controls.confirmInstalled")}
              variant="default"
              icon={<Play data-icon="inline-start" />}
            />
          )}
          <StopButton action={actions.stop} />
        </>
      )
    case "waiting-review":
    case "paused-before-operation":
    case "paused-program":
    case "held":
      return (
        <>
          <ResumeButton action={actions.resume} />
          <StopButton action={actions.stop} />
        </>
      )
    case "ended":
      return (
        <MachineActionButton
          action={actions.dismiss}
          label={t("controls.dismiss")}
          icon={<X data-icon="inline-start" />}
        />
      )
  }
}

/** Run keeping the tool the machine holds, which is the program's first. */
export type KeepTool = {
  readonly tool: number
  readonly kept: boolean
  readonly onKeptChange: (kept: boolean) => void
}

const keepToolHint = (tool: number, t: JobT) =>
  t("controls.keepToolHint", { tool })

function KeepToolSwitch({ keepTool }: { keepTool: KeepTool }) {
  const id = useId()
  const { t } = useTranslation("job")
  const hint = keepToolHint(keepTool.tool, t)
  return (
    <Field orientation="horizontal" className="w-auto">
      <Switch
        id={id}
        checked={keepTool.kept}
        aria-description={hint}
        onCheckedChange={keepTool.onKeptChange}
      />
      <FieldLabel htmlFor={id}>
        <Hint text={hint}>
          {t("controls.keepTool", { tool: keepTool.tool })}
        </Hint>
      </FieldLabel>
    </Field>
  )
}

/**
 * The top of the job panel, in view however far its stages scroll: the job's controls, and
 * its status once there is a job.
 */
export function JobToolbar({
  view,
  actions,
  run,
  runLabel,
  between = null,
  keepTool,
}: {
  view: JobView
  actions: JobActions
  /** Disabled with the Run checklist's first blocker, or null when there is no launch. */
  run: MachineAction | null
  /** What Run is called when it starts more than the plate's program. */
  runLabel?: string
  /** The Stop of programs that run one after the other, while none does. */
  between?: StopBetween | null
  /** Offered beside Run while the machine holds the program's first tool. */
  keepTool: KeepTool | null
}) {
  const { t } = useTranslation("job")
  return (
    <div
      role="toolbar"
      aria-label={t("controls.toolbarAria")}
      className="flex shrink-0 flex-wrap items-center gap-2 border-b p-3"
    >
      <JobControls
        view={view}
        actions={actions}
        run={run}
        runLabel={runLabel}
        between={between}
      />
      {between && run?.reason && (
        <p role="alert" className="w-full text-sm text-muted-foreground">
          {run.reason}
        </p>
      )}
      {view.kind === "idle" && keepTool && (
        <KeepToolSwitch keepTool={keepTool} />
      )}
      {view.kind !== "idle" && (
        <div className="ml-auto min-w-0">
          <JobStatusBadge view={view} />
        </div>
      )}
    </div>
  )
}
