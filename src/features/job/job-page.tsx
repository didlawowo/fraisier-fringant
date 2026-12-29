import { retireCapture } from "@/features/bed-photo/bed-picture"
import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { useDefaultLayout } from "react-resizable-panels"
import { FileCode } from "lucide-react"
import {
  useCompiledPlate,
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { activePlate } from "@/domain/plate/active"
import { firstToolChange } from "@/machine/contract"
import { useFreshTelemetry, useMachineSnapshot } from "@/platform/machine"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DeviceCard } from "@/features/prepare/sidebar-header"
import { MachineDiagnosis } from "@/features/device/machine-diagnosis"
import { MachineConsole } from "./machine-console"
import { CutFacts } from "./cut-facts"
import { GCodeListing } from "./gcode-listing"
import { JobCamera } from "./job-camera"
import { useJobActions, useRunChecklist, useRunJob } from "./job-hooks"
import type { MachineAction } from "./job-hooks"
import { JobSummary } from "./job-stages"
import { JobTimelineBar } from "./job-timeline"
import { JobToolbar } from "./job-toolbar"
import { followTarget, jobSubject } from "./job-view"
import type { JobSubject, JobView } from "./job-view"
import { JobViewer } from "./job-viewer"
import { preparedProgram, useCompiledProgramCheck } from "./program-check"
import { RunStageList } from "./run-stage-list"
import type { ProgramCheck } from "./program-check"
import { useCutPrediction } from "./use-cut-prediction"
import { useJobTimeline } from "./use-job-timeline"
import type { JobTimeline } from "./use-job-timeline"
import { useCameraSurvey } from "./use-camera-survey"
import { useProbeReview } from "./probe-review"
import { useJobView } from "./use-job-view"
import { MeasurePanel } from "@/features/measure/measure-panel"
import {
  openMeasure,
  startMeasure,
  stopMeasure,
  useMeasure,
} from "@/features/measure/measure-store"
import { useProbingReason } from "@/features/prepare/add-operation/probing-picker"

export type JobPageMode = "job" | "measure"

/**
 * The job panel: the connected device and the job's controls on top, then its stages from the
 * checks to its end.
 */
function JobPanel({
  camera,
  view,
  subject,
  check,
  mode,
}: {
  camera: ReturnType<typeof useCameraSurvey>
  view: JobView
  subject: JobSubject | null
  check: ProgramCheck
  mode: JobPageMode
}) {
  const { t } = useTranslation("job")
  const actions = useJobActions()
  const runJob = useRunJob()
  const { t: mt } = useTranslation("measure")
  const measure = useMeasure()
  const probingReason = useProbingReason()
  const { connection } = useMachineSnapshot()
  const library = useWorkspace((state) => state.tools)
  const measuring = mode === "measure"
  const checklist = useRunChecklist(
    subject?.plate ?? null,
    subject?.compiled ?? null,
    check,
    measuring
  )
  // The machine holds the program's first tool: Run may keep it rather than change to it.
  const held = useFreshTelemetry()?.tool ?? null
  const source = subject?.compiled.program.source ?? null
  const firstTool = useMemo(
    () => (source === null ? null : firstToolChange(source)),
    [source]
  )
  const [keep, setKeep] = useState(false)
  const keepable =
    // A measure keeps the probe itself, once its first program measured it.
    !measuring &&
    (measure?.status ?? "finished") === "finished" &&
    view.kind === "idle" &&
    firstTool !== null &&
    held === firstTool
  const review = useProbeReview(camera, view, checklist, keepable && keep)
  const plateRun: MachineAction = {
    reason:
      measure?.status === "running"
        ? mt("running")
        : (checklist.blocker ?? review.reason),
    pending: runJob.pending,
    run: () => {
      if (review.verify) {
        void review.verify().then((ok) => {
          if (ok) start()
        })
      } else start()
    },
  }
  const run = measuring ? measureRun() : plateRun
  /** The Measure tab's one launch, or the reason it cannot launch yet. */
  function measureRun(): MachineAction | null {
    if (!measure)
      return { reason: probingReason, pending: false, run: openMeasure }
    if (measure.status === "opening")
      return {
        reason: mt(
          measure.missing.length ? "before.missing" : "before.planning"
        ),
        pending: false,
        run: () => {},
      }
    if (measure.status !== "planned") return null
    return {
      reason: measure.next ? checklist.blocker : mt("before.unreachable"),
      pending: false,
      run: () => {
        if (checklist.ready && connection.id)
          startMeasure(measure.id, connection.id)
      },
    }
  }
  function start() {
    if (!subject || !checklist.ready) return
    const ticket = review.consume()
    if (review.requested && !ticket) return
    retireCapture()
    runJob.start(
      subject.plate,
      subject.compiled,
      library,
      keepable && keep ? firstTool : null,
      ticket ?? undefined,
      review.discovery()
    )
  }
  return (
    <aside
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden"
      aria-label={t("jobPage.region")}
    >
      <div className="shrink-0 p-3 pb-0">
        <DeviceCard />
      </div>
      <JobToolbar
        view={view}
        actions={actions}
        run={run}
        runLabel={
          measuring &&
          (!measure ||
            measure.status === "opening" ||
            measure.status === "planned")
            ? mt("run")
            : undefined
        }
        between={
          measure?.status === "running"
            ? {
                label: mt("stop"),
                run: () => stopMeasure(measure.id, { code: "user" }),
              }
            : null
        }
        keepTool={
          !measuring && keepable
            ? { tool: firstTool, kept: keep, onKeptChange: setKeep }
            : null
        }
      />
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-3 p-3">
          {!measuring && review.failed && (
            <p role="alert">{t("supervision.failed")}</p>
          )}
          {!measuring && !measure && review.panel}
          {measuring && <MeasurePanel emptyReason={probingReason} />}
          <JobSummary view={view} subject={subject} />
          <MachineDiagnosis />
          <RunStageList
            view={view}
            subject={subject}
            tools={
              view.kind !== "idle" && view.session
                ? view.session.tools
                : library
            }
            actions={actions}
            checklist={checklist}
            parts={Math.max(1, preparedProgram(check)?.parts.length ?? 1)}
          />
        </div>
      </ScrollArea>
    </aside>
  )
}

/** The G-code the job runs, above the machine console. */
function ProgramPanel({
  subject,
  check,
  timeline,
}: {
  subject: JobSubject | null
  check: ProgramCheck
  timeline: JobTimeline
}) {
  const { t } = useTranslation("job")
  const layout = useDefaultLayout({
    id: "openspindle-job-program",
    panelIds: ["job-code", "job-console"],
    onlySaveAfterUserInteractions: true,
  })
  return (
    <ResizablePanelGroup
      orientation="vertical"
      defaultLayout={layout.defaultLayout}
      onLayoutChanged={layout.onLayoutChanged}
    >
      <ResizablePanel id="job-code" minSize={120}>
        {subject ? (
          <GCodeListing
            compiled={subject.compiled}
            operations={subject.plate.operations}
            check={check}
            line={timeline.line}
            onSeekLine={timeline.seekLine}
          />
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileCode />
              </EmptyMedia>
              <EmptyTitle>{t("listing.emptyTitle")}</EmptyTitle>
              <EmptyDescription>
                {t("listing.emptyDescription")}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </ResizablePanel>
      <ResizableHandle withHandle aria-label={t("jobPage.resizeConsole")} />
      <ResizablePanel id="job-console" defaultSize="30" minSize={96}>
        <MachineConsole />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

/**
 * The Cut and Measure tabs share the program viewer, but never share a launch: Cut shows the
 * selected plate, while Measure shows only the bed measure's programs.
 */
export function JobPage({
  requestedLine,
  onRequestedLineShown,
  mode = "job",
}: {
  /** A program line to show once, for example from a deep link. */
  requestedLine: number | null
  onRequestedLineShown: () => void
  mode?: JobPageMode
}) {
  const { t } = useTranslation("job")
  const view = useJobView()
  const selectedPlate = useSelectedPlate()
  const selectedCompiled = useCompiledPlate(selectedPlate)
  // The plate as it machines: what Run checks, sends and follows.
  const selected = useMemo(
    () =>
      selectedPlate && selectedCompiled
        ? { plate: activePlate(selectedPlate), compiled: selectedCompiled }
        : null,
    [selectedPlate, selectedCompiled]
  )
  const measure = useMeasure()
  const isMeasure = mode === "measure"
  // Each phase shows only its own job. In particular, Cut never shows a measure's program.
  let displayView: JobView = view
  if (isMeasure) {
    displayView = { kind: "idle" }
    if (
      measure &&
      measure.status !== "opening" &&
      view.kind !== "idle" &&
      view.session?.measure === measure.id
    ) {
      displayView = view
      // Between two programs, show the next one rather than the last job's session.
      if (
        measure.status === "running" &&
        view.kind === "ended" &&
        measure.next !== null
      )
        displayView = { kind: "idle" }
    }
  } else if (
    view.kind !== "idle" &&
    (view.session?.measure != null || measure?.status === "running")
  ) {
    displayView = { kind: "idle" }
  }
  const probed =
    isMeasure && measure && measure.status !== "opening" ? measure.next : null
  const measuring = useCompiledPlate(probed?.plate ?? null)
  const measureSubject =
    probed && measuring ? { plate: probed.plate, compiled: measuring } : null
  const shown = isMeasure ? measureSubject : selected
  const camera = useCameraSurvey(
    shown,
    displayView.kind === "idle" && !isMeasure && measure?.status !== "running"
  )
  const shownMeasureSession =
    isMeasure && displayView.kind !== "idle" ? displayView.session : null
  const subject = isMeasure
    ? (shownMeasureSession ?? measureSubject)
    : jobSubject(displayView, camera.preview)
  const check = useCompiledProgramCheck(subject?.compiled ?? null)
  const timeline = useJobTimeline(subject, followTarget(displayView))
  const prediction = useCutPrediction(subject)
  const layout = useDefaultLayout({
    id: "openspindle-job",
    panelIds: ["job-panel", "job-viewer", "job-program"],
    onlySaveAfterUserInteractions: true,
  })

  const { seekLine } = timeline
  // Only a new request seeks; the callbacks of the render that carried it are current.
  useEffect(() => {
    if (requestedLine === null) return
    seekLine(requestedLine)
    onRequestedLineShown()
  }, [requestedLine])

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-0 flex-1"
      defaultLayout={layout.defaultLayout}
      onLayoutChanged={layout.onLayoutChanged}
    >
      <ResizablePanel
        id="job-panel"
        defaultSize={400}
        minSize={320}
        maxSize={640}
        groupResizeBehavior="preserve-pixel-size"
      >
        <JobPanel
          camera={camera}
          view={displayView}
          subject={subject}
          check={check}
          mode={mode}
        />
      </ResizablePanel>
      <ResizableHandle withHandle aria-label={t("jobPage.resizeJobPanel")} />
      <ResizablePanel id="job-viewer" minSize={320}>
        <main
          className="relative flex h-full min-h-0 min-w-0 flex-col"
          aria-label={t("jobPage.jobPreview")}
        >
          <JobViewer shown={subject} frames={timeline.frames} />
          <JobTimelineBar
            timeline={timeline}
            details={
              <CutFacts
                subject={subject}
                prediction={prediction}
                line={timeline.line}
                tool={timeline.tool}
              />
            }
          />
          <JobCamera
            shown={subject}
            frames={timeline.live ? timeline.frames : undefined}
          />
        </main>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label={t("jobPage.resizeGcodePanel")} />
      <ResizablePanel
        id="job-program"
        defaultSize={360}
        minSize={280}
        maxSize={640}
        groupResizeBehavior="preserve-pixel-size"
      >
        <ProgramPanel subject={subject} check={check} timeline={timeline} />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
