import { retireCapture } from "@/features/bed-photo/bed-picture"
import { useEffect, useMemo, useState } from "react"
import { cn } from "cn"
import { useTranslation } from "react-i18next"
import { useDefaultLayout } from "react-resizable-panels"
import { FileCode } from "lucide-react"
import {
  useCompiledPlate,
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { runPlate } from "./run-plate"
import type { RunContext } from "./run-checklist"
import { useUnconfirmedCut } from "@/features/contour/centre-store"
import type { Diagnostic } from "@/domain/diagnostics"
import { firstToolChange, isSimulator } from "@/machine/contract"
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
import { MachineDiagnosis } from "@/features/device/machine-diagnosis"
import { MachineConsole } from "./machine-console"
import { CutFacts } from "./cut-facts"
import { GCodeListing } from "./gcode-listing"
import { RunEstimate, RunMonitor } from "./run-monitor"
import { JobCamera } from "./job-camera"
import { useJobActions, useRunChecklist, useRunJob } from "./job-hooks"
import type { MachineAction } from "./job-hooks"
import { JobSummary } from "./job-stages"
import { StopNotice, useStopFinding } from "./stop-notice"
import { JobTimelineBar } from "./job-timeline"
import { JobToolbar } from "./job-toolbar"
import { followTarget, jobSubject, cutsStock } from "./job-view"
import type { ActiveJobView, JobSubject, JobView } from "./job-view"
import { tabJob } from "./job-phase"
import type { JobPhaseTab } from "./job-phase"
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
import { PROGRAM_OPEN, useStoredFlag } from "./use-stored-flag"
import { MeasurePanel } from "@/features/measure/measure-panel"
import {
  startMeasure,
  stopMeasure,
  useMeasure,
} from "@/features/measure/measure-store"
import { useProbingReason } from "@/features/prepare/add-operation/probing-picker"

/**
 * The job panel: the connected device and the job's controls on top, then its stages from the
 * checks to its end.
 */
function JobPanel({
  camera,
  neighbours,
  unconfirmed,
  eta,
  view,
  elsewhere,
  underMeasure,
  subject,
  check,
  mode,
}: {
  eta: JobTimeline["eta"]
  unconfirmed: RunContext["unconfirmed"]
  neighbours: readonly Diagnostic[]
  camera: ReturnType<typeof useCameraSurvey>
  view: JobView
  /** The other tab's job while it is under way: this panel only offers to stop it. */
  elsewhere: ActiveJobView | null
  /** A bed measure is under way, between two of its programs too. */
  underMeasure: boolean
  subject: JobSubject | null
  check: ProgramCheck
  mode: JobPhaseTab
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
    measuring,
    neighbours,
    unconfirmed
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
      (underMeasure ? mt("running") : null) ??
      checklist.blocker ??
      review.reason,
    pending: runJob.pending,
    run: () => {
      if (review.verify) {
        void review.verify().then((ok) => {
          if (ok) start()
        })
      } else start()
    },
  }
  // A measure also stops the machine itself, on an unexpected contact: that is no user's stop.
  const askedToStop =
    !measuring ||
    (measure?.status === "stopped" && measure.stop?.code === "user")
  const ownStop = useStopFinding(view)
  const stopFinding = askedToStop ? ownStop : null
  // Without a program of a measure, there is nothing to check yet: the plates are not at fault.
  const prepared = !measuring || subject !== null
  const run = measuring ? measureRun() : plateRun
  const cutLabel =
    subject && cutsStock(subject.plate) ? t("controls.cut") : undefined
  /** The Measure tab's one launch, or the reason it cannot launch yet. */
  function measureRun(): MachineAction | null {
    // Prepared from the panel, never from this button: a double click must not launch.
    if (!measure)
      return {
        reason: probingReason ?? mt("before.prepare"),
        pending: false,
        run: () => {},
      }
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
      aria-label={measuring ? mt("title") : t("jobPage.region")}
    >
      <JobToolbar
        view={view}
        elsewhere={elsewhere}
        actions={actions}
        run={run}
        runLabel={
          measuring &&
          (!measure ||
            measure.status === "opening" ||
            measure.status === "planned")
            ? mt("launch")
            : cutLabel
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
      {!measuring && !elsewhere && view.kind === "idle" && (
        <RunEstimate subject={subject} eta={eta} />
      )}
      {!measuring && view.kind !== "idle" && view.kind !== "ended" && (
        <RunMonitor view={view} />
      )}
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-3 p-3">
          {!measuring && review.failed && (
            <p role="alert">{t("supervision.failed")}</p>
          )}
          {!measuring && !measure && review.panel}
          {measuring && <MeasurePanel emptyReason={probingReason} />}
          {prepared && <JobSummary view={view} subject={subject} />}
          {stopFinding ? (
            <StopNotice finding={stopFinding} />
          ) : (
            <MachineDiagnosis />
          )}
          {prepared && (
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
              collapsible={measuring && measure?.status === "running"}
            />
          )}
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
  mode?: JobPhaseTab
}) {
  const { t } = useTranslation("job")
  const view = useJobView()
  const selection = useSelectedPlate()
  const plates = useWorkspace((state) => state.plates)
  const tools = useWorkspace((state) => state.tools)
  const prepared = useMemo(
    () => selection && runPlate(selection, plates, tools),
    [selection, plates, tools]
  )
  const selectedPlate = prepared?.plate ?? null
  // The plate as it is set up: the shared clamps added to run it are not part of what was confirmed.
  const unconfirmed = useUnconfirmedCut(selection)
  const selectedCompiled = useCompiledPlate(selectedPlate)
  // The plate as it machines: what Run checks, sends and follows.
  const selected = useMemo(
    () =>
      selectedPlate && selectedCompiled
        ? { plate: selectedPlate, compiled: selectedCompiled }
        : null,
    [selectedPlate, selectedCompiled]
  )
  const measure = useMeasure()
  const isMeasure = mode === "measure"
  const tab = tabJob(mode, view, measure)
  const displayView = tab.view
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
  const [programOpen, setProgramOpen] = useStoredFlag(PROGRAM_OPEN)
  const snapshot = useMachineSnapshot()
  const cameraAvailable =
    !!snapshot.connection.device && snapshot.features?.camera === true
  const measureRunning = isMeasure && measure?.status === "running"
  const [cameraSmall, setCameraSmall] = useStoredFlag(
    "openspindle:job-camera-small"
  )
  const cutting =
    !isMeasure && displayView.kind !== "idle" && displayView.kind !== "ended"
  const [smallFor, setSmallFor] = useState<string | null>(null)
  const swapCamera = measureRunning || cutting
  const small = cutting ? smallFor === displayView.job.id : cameraSmall
  const cameraLarge = swapCamera && cameraAvailable && !small
  const simulator =
    snapshot.connection.device && isSimulator(snapshot.connection.device)
  const preview =
    !isMeasure &&
    !tab.measuring &&
    (view.kind === "idle" || view.kind === "ended" || simulator)
  function toggleCamera() {
    if (cutting) setSmallFor(small ? null : displayView.job.id)
    else setCameraSmall(!cameraSmall)
  }
  const layout = useDefaultLayout({
    id: "openspindle-job",
    panelIds: [
      "job-panel",
      "job-viewer",
      ...(programOpen ? ["job-program"] : []),
    ],
    onlySaveAfterUserInteractions: true,
  })

  const { seekLine } = timeline
  // Only a new request seeks; the callbacks of the render that carried it are current.
  useEffect(() => {
    if (requestedLine === null) return
    if (!programOpen) setProgramOpen(true)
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
          eta={timeline.eta}
          neighbours={subject === selected ? (prepared?.neighbours ?? []) : []}
          unconfirmed={subject === selected ? unconfirmed : null}
          view={displayView}
          elsewhere={tab.elsewhere}
          underMeasure={tab.measuring}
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
          {preview && subject && (
            <p role="status" className="bg-muted px-3 py-2 text-sm">
              {t(
                simulator && view.kind === "running"
                  ? "monitor.simulatedMachine"
                  : "monitor.simulation"
              )}
            </p>
          )}
          {!isMeasure && !simulator && view.kind === "running" && (
            <p
              role="status"
              className="bg-primary px-3 py-2 text-sm text-primary-foreground"
            >
              {t("monitor.moving")}
            </p>
          )}
          {/* The same tree whichever is large: a swap changes places, it remounts neither. */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            <div
              className={cn(
                "flex flex-col",
                cameraLarge
                  ? "absolute right-3 bottom-3 z-10 h-45 w-80 overflow-hidden rounded-lg bg-background shadow-lg ring-1 ring-foreground/10"
                  : "min-h-0 flex-1"
              )}
            >
              <JobViewer
                shown={subject}
                frames={timeline.frames}
                thumbnail={cameraLarge}
              />
            </div>
            <JobCamera
              shown={subject}
              frames={timeline.live ? timeline.frames : undefined}
              swap={
                swapCamera
                  ? {
                      large: cameraLarge,
                      toggle: toggleCamera,
                    }
                  : null
              }
            />
          </div>
          {swapCamera && !cameraAvailable && (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {t("camera.none")}
            </p>
          )}
          <JobTimelineBar
            timeline={
              cutting && timeline.live ? { ...timeline, eta: null } : timeline
            }
            details={
              isMeasure ? null : (
                <CutFacts
                  subject={subject}
                  prediction={prediction}
                  line={timeline.line}
                  tool={timeline.tool}
                />
              )
            }
          />
        </main>
      </ResizablePanel>
      {programOpen && (
        <>
          <ResizableHandle
            withHandle
            aria-label={t("jobPage.resizeGcodePanel")}
          />
          <ResizablePanel
            id="job-program"
            defaultSize={360}
            minSize={280}
            maxSize={640}
            groupResizeBehavior="preserve-pixel-size"
          >
            <ProgramPanel subject={subject} check={check} timeline={timeline} />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  )
}
