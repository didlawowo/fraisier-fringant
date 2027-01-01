import { ReopenPanel } from "./reopen-panel"
import { useEffect, useMemo, useState } from "react"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Check, ChevronDown, CircleAlert, RotateCcw, X } from "lucide-react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { FieldDescription } from "@/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/components/ui/toast"
import { ReasonButton } from "@/components/workspace/reason-button"
import { applies, applyMeasure } from "@/domain/probing/tasks/measure/apply"
import {
  clampsOver,
  measureSeconds,
  touchedWalls,
} from "@/domain/probing/tasks/measure/overview"
import { reportOf } from "@/domain/probing/tasks/measure/report"
import type { PieceReport } from "@/domain/probing/tasks/measure/report"
import { measureRemaining } from "@/domain/probing/tasks/measure/remaining"
import { contactCount } from "@/domain/probing/tasks/measure/sequence"
import {
  measureStep,
  needsProbeCheck,
  pointsFound,
} from "@/domain/probing/tasks/measure/steps"
import type { Missing, World } from "@/domain/probing/tasks/measure/world"
import { dispatchAndKeep } from "@/features/history/auto-save"
import { StageCard } from "@/features/job/stage-card"
import { shownText } from "@/i18n/renderer"
import { useJobView } from "@/features/job/use-job-view"
import { progressOf, routineEndedAt } from "./contacts"
import {
  heightFacts,
  pieceFacts,
  pieceNotes,
  reasonText,
  stopText,
  wallText,
} from "./measure-facts"
import type { Fact } from "./measure-facts"
import { HeightView } from "./height-view"
import { MeasureMap } from "./measure-map"
import {
  changeMeasure,
  closeMeasure,
  onlyPiece,
  openMeasure,
  placementKey,
  useMeasure,
} from "./measure-store"
import { useProbeToCheck } from "./probe-check"
import { ProbeSeenButton } from "./probe-seen-button"
import type { Measure } from "./measure-store"

/** The bed measure on the Measure tab: what it will touch, how far it is, then what it found. */
export function MeasurePanel(props: { emptyReason?: string | null }) {
  return (
    <ReopenPanel>
      <StandardPanel {...props} />
    </ReopenPanel>
  )
}

function StandardPanel({ emptyReason }: { emptyReason?: string | null }) {
  const { t } = useTranslation("measure")
  const measure = useMeasure()
  if (!measure)
    return (
      <StageCard title={t("title")} description={t("description")}>
        <ReasonButton
          label={t("run")}
          reason={emptyReason ?? null}
          size="sm"
          onClick={openMeasure}
        >
          {t("run")}
        </ReasonButton>
      </StageCard>
    )
  switch (measure.status) {
    case "opening":
      return <Opening missing={measure.missing} />
    case "planned":
      return <Planned measure={measure} />
    case "running":
      return <Running measure={measure} />
    case "finished":
    case "stopped":
      return <Ended measure={measure} />
  }
}

function CloseButton() {
  const { t } = useTranslation("measure")
  return (
    <Button variant="outline" size="sm" onClick={closeMeasure}>
      <X data-icon="inline-start" />
      {t("close")}
    </Button>
  )
}

/** What is asked of each thing the photo showed. */
const UNCONFIRMED = {
  clamp: "missing.unconfirmed",
  screw: "missing.unconfirmedScrew",
  other: "missing.unconfirmedOther",
} as const

function Opening({ missing }: { missing: readonly Missing[] }) {
  const { t } = useTranslation("measure")
  const workspace = useWorkspaceStore()
  const plates = useWorkspace((state) => state.plates)
  /** Each plate names its own fixtures, so two plates may each have a "Clamp". */
  const nameOf = (one: Missing) => {
    if (!("name" in one)) return undefined
    const plate =
      plates.length > 1 && "plateId" in one
        ? plates.find(({ id }) => id === one.plateId)
        : undefined
    return plate
      ? `${shownText(one.name)} (${shownText(plate.name)})`
      : shownText(one.name)
  }
  const unconfirmed = missing.flatMap((one) =>
    one.code === "unconfirmed" ? [one] : []
  )
  const lock = (ones: typeof unconfirmed) =>
    workspace.dispatch({
      type: "batch",
      commands: ones.map(({ plateId, fixtureId }) => ({
        type: "fixture.lock",
        plateId,
        fixtureId,
        locked: true,
      })),
    })
  return (
    <StageCard
      title={t("title")}
      description={missing.length ? t("before.missing") : t("before.planning")}
    >
      {missing.length > 0 && (
        <ItemGroup aria-label={t("before.missing")}>
          {missing.map((one, index) => (
            <Item key={index} size="xs" variant="outline" role="listitem">
              <ItemContent>
                <ItemDescription className="line-clamp-none">
                  {t(
                    one.code === "unconfirmed"
                      ? UNCONFIRMED[one.holder]
                      : `missing.${one.code}`,
                    { name: nameOf(one) }
                  )}
                </ItemDescription>
              </ItemContent>
              {one.code === "unconfirmed" && (
                <ItemActions>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => lock([one])}
                  >
                    {t("missing.confirm")}
                  </Button>
                </ItemActions>
              )}
              {one.code === "off-hole" && (
                <ItemActions>
                  <Link
                    to="/prepare"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    {t("missing.prepare")}
                  </Link>
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
      )}
      <div className="flex flex-wrap gap-2">
        {unconfirmed.length > 1 && (
          <Button size="sm" onClick={() => lock(unconfirmed)}>
            <Check data-icon="inline-start" />
            {t("missing.confirmAll", { count: unconfirmed.length })}
          </Button>
        )}
        <CloseButton />
      </div>
    </StageCard>
  )
}

/** The walls the probe cannot touch, each with why. */
function UnmeasuredList({ reports }: { reports: readonly PieceReport[] }) {
  const { t } = useTranslation("measure")
  const left = reports.flatMap(({ plateId, name, unmeasured }) =>
    unmeasured.map((each) => ({ plateId, name, each }))
  )
  if (!left.length) return null
  return (
    <div className="flex flex-col gap-1">
      <h3>{t("after.unmeasured")}</h3>
      <ul className="flex flex-col gap-1 text-muted-foreground">
        {left.map(({ plateId, name, each }) => (
          <li key={`${plateId} ${each.wall.id}`}>
            {name}, {wallText(each, t)} : {reasonText(each.reason, t)}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The cut-out walls a single contact tells, where a burr would go unnoticed. */
function TouchedOnceList({ reports }: { reports: readonly PieceReport[] }) {
  const { t } = useTranslation("measure")
  const once = reports.flatMap(({ plateId, name, touchedOnce }) =>
    touchedOnce.map((wall) => ({ plateId, name, wall }))
  )
  if (!once.length) return null
  return (
    <div className="flex flex-col gap-1">
      <h3>{t("after.touchedOnce")}</h3>
      <p>{t("after.touchedOnceWhy")}</p>
      <ul className="flex flex-col gap-1 text-muted-foreground">
        {once.map(({ plateId, name, wall }) => (
          <li key={`${plateId} ${wall.id}`}>
            {name}, {wallText({ wall }, t)}
          </li>
        ))}
      </ul>
    </div>
  )
}

const minutesOf = (seconds: number) => Math.max(1, Math.round(seconds / 60))

const clockTime = (at: number, language: string) =>
  new Intl.DateTimeFormat(language, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(at)

function Planned({ measure }: { measure: Measure }) {
  const { t, i18n } = useTranslation("measure")
  const now = useNow()
  const { forecast, context, start } = measure
  const { programs } = forecast
  const only = onlyPiece(measure)
  const reports = useMemo(
    () => reportOf(forecast.world, false, only),
    [forecast, only]
  )
  const clamps = useMemo(() => clampsOver(context.plates), [context])
  const seconds = measureSeconds(programs, context.kit.probing?.pace)
  let duration = t("noDuration")
  if (measure.foretelling) duration = t("durationPending")
  else if (seconds !== null)
    duration = t("minutes", { minutes: minutesOf(seconds) })
  return (
    <StageCard
      title={t(programs.length ? "before.ready" : "title")}
      description={
        programs.length
          ? t("before.summary", {
              programs: programs.length,
              contacts: contactCount(programs),
              duration,
            })
          : t("before.unreachable")
      }
    >
      {seconds !== null && !measure.foretelling && programs.length > 0 && (
        <FieldDescription className="font-numeric">
          {t("before.end", {
            time: clockTime(now + seconds * 1000, i18n.language),
          })}
        </FieldDescription>
      )}
      <MeasureMap world={start} programs={programs} />
      {programs.length > 0 && (
        <>
          <p>{t("before.approval")}</p>
          <p>{t("before.probe")}</p>
        </>
      )}
      {start.disputes.map(({ plates, names: [one, two] }) => (
        <Alert key={plates.join(" ")} variant="warning">
          <CircleAlert />
          <AlertDescription>
            {t("before.overlap", { one, two })}
          </AlertDescription>
        </Alert>
      ))}
      <Alert variant="warning">
        <CircleAlert />
        <AlertDescription>{t("before.screws")}</AlertDescription>
      </Alert>
      {clamps.length > 0 && (
        <ItemGroup aria-label={t("before.clamps")}>
          {clamps.map(({ plateId, fixtureId, name, pieces }) => (
            <Item key={`${plateId} ${fixtureId}`} size="xs" role="listitem">
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
                <ItemDescription>
                  {pieces.length
                    ? t("before.clampHolds", { pieces: pieces.join(", ") })
                    : t("before.clampHoldsNone")}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
      <UnmeasuredList reports={reports} />
      <div>
        <CloseButton />
      </div>
    </StageCard>
  )
}

/** How far each piece is: the edges touched of those it has, and its top. */
function PieceProgress({ world, only }: { world: World; only: string | null }) {
  const { t } = useTranslation("measure")
  return (
    <ItemGroup aria-label={t("before.pieces")}>
      {world.pieces.map((piece) => {
        const edges = touchedWalls(piece)
        return (
          <Item key={piece.plateId} size="xs" role="listitem">
            <ItemContent>
              <ItemTitle>{piece.name}</ItemTitle>
              <ItemDescription>
                {only !== null && piece.plateId !== only ? (
                  t("outside")
                ) : (
                  <>
                    {t("during.edges", edges)}{" "}
                    {t(piece.tops.length ? "during.top" : "during.noTop")}
                  </>
                )}
              </ItemDescription>
            </ItemContent>
          </Item>
        )
      })}
    </ItemGroup>
  )
}

/** The time now, kept up while something shows it, epoch ms. */
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}

function Running({ measure }: { measure: Measure }) {
  const { t, i18n } = useTranslation("measure")
  const view = useJobView()
  const now = useNow()
  const { next, done, sent, forecast, context, startedAt } = measure
  const job =
    sent && view.kind !== "idle" && view.session?.measure === measure.id
      ? view.job
      : null
  const { world, routines } = useMemo(
    () =>
      job ? progressOf(measure, job) : { world: measure.world, routines: 0 },
    [measure, job]
  )
  const pace = context.kit.probing?.pace
  const all = Math.max(forecast.programs.length, done.length + (next ? 1 : 0))
  const count = next?.shots.length ?? 0
  const since = startedAt ?? now
  const elapsed = Math.max(0, now - since) / 1000
  const touchedAt =
    (job && routineEndedAt(job, routines)) ?? measure.touchedAt ?? since
  const remaining = measureRemaining({
    forecast: forecast.programs,
    done,
    next,
    routines,
    elapsed,
    marked: Math.max(0, touchedAt - since) / 1000,
    pace,
  })
  const formatDuration = (seconds: number) => {
    const minutes = Math.round(seconds / 60)
    if (minutes < 60) return t("during.minutes", { minutes })
    return t("during.duration", {
      hours: Math.floor(minutes / 60),
      minutes: minutes % 60,
    })
  }
  const end =
    remaining === null ? null : clockTime(now + remaining * 1000, i18n.language)
  const step = measureStep(next, routines)
  const stepTitles = {
    edges: "during.stepEdges",
    cutouts: "during.stepCutouts",
    top: "during.stepTop",
  } as const
  const piece =
    world.pieces.find(({ plateId }) => plateId === step?.plateId)?.name ?? ""
  const current = next
    ? [{ ...next, shots: next.shots.slice(0, routines) }]
    : []
  const found = contactCount([...done, ...current])
  const planned = Math.max(contactCount(forecast.programs), found)
  return (
    <StageCard
      title={step ? t(stepTitles[step.kind], { piece }) : t("during.planning")}
      description={t("during.contacts", { found, planned })}
    >
      <Progress
        aria-label={t("title")}
        value={(100 * (done.length + (count ? routines / count : 0))) / all}
      />
      <FieldDescription className="font-numeric">
        {remaining === null
          ? t("during.unknown", { elapsed: formatDuration(elapsed) })
          : t("during.time", {
              elapsed: formatDuration(elapsed),
              left: formatDuration(remaining),
              end: end ?? "",
            })}
      </FieldDescription>
      <MeasureMap world={world} programs={next ? [next] : []} />
      <PieceProgress world={world} only={onlyPiece(measure)} />
    </StageCard>
  )
}

function FactList({ facts }: { facts: readonly Fact[] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&_dd]:text-right [&_dd]:font-numeric [&_dt]:text-muted-foreground">
      {facts.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function PieceResult({ report }: { report: PieceReport }) {
  const { t } = useTranslation("measure")
  const heights = heightFacts(report, t)
  if (report.outside)
    return (
      <div className="flex flex-col gap-2">
        <h3>{report.name}</h3>
        <FieldDescription>{t("outside")}</FieldDescription>
      </div>
    )
  return (
    <div className="flex flex-col gap-2">
      <h3>{report.name}</h3>
      <FactList facts={pieceFacts(report, t)} />
      {report.top && <HeightView report={report} />}
      {heights.length > 0 && (
        <Collapsible>
          <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
            {t("after.seeHeights")}
            <ChevronDown data-icon="inline-end" />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <FactList facts={heights} />
          </CollapsibleContent>
        </Collapsible>
      )}
      {pieceNotes(report, t).map((note) => (
        <FieldDescription key={note}>{note}</FieldDescription>
      ))}
    </div>
  )
}

function Ended({ measure }: { measure: Measure }) {
  const { t } = useTranslation("measure")
  const { t: history } = useTranslation("history")
  const workspace = useWorkspaceStore()
  const plates = useWorkspace((state) => state.plates)
  const { status, stop, world, start, id, applied } = measure
  const toCheck = useProbeToCheck()
  const stopped = status === "stopped"
  const only = onlyPiece(measure)
  const reports = useMemo(
    () => reportOf(world, stopped, only),
    [world, stopped, only]
  )
  const kept = Math.max(0, pointsFound(world) - pointsFound(start))
  const userStopped = stop?.code === "user"
  const checkProbe = toCheck || (stop ? needsProbeCheck(stop.code) : false)
  const same = useMemo(
    () => placementKey(plates) === measure.key,
    [plates, measure.key]
  )
  const applyReason = () => {
    if (applied) return t("after.applied")
    if (!reports.some(applies)) return t("after.nothing")
    return same ? null : t("after.changedSince")
  }
  const apply = () => {
    const command = applyMeasure(reports, plates)
    if (!command) return
    const result = dispatchAndKeep(
      workspace,
      command,
      history("autoMeasure"),
      (reason) =>
        toast.warning(
          history("autoSkipped", { name: history("autoMeasure") }),
          { description: reason }
        )
    )
    if (!result.ok) return
    // What was touched goes with the pieces where the measure put them, not where they go next.
    const key = placementKey(workspace.state.plates)
    changeMeasure(id, (current) => ({ ...current, applied: true, key }))
  }
  return (
    <StageCard title={t(stopped ? "after.stopped" : "after.finished")}>
      {stop && (
        <Alert variant={userStopped ? "default" : "destructive"}>
          {!userStopped && <CircleAlert />}
          <AlertTitle>{stopText(stop, t)}</AlertTitle>
          <AlertDescription>
            {t("after.kept", { count: kept })}{" "}
            {checkProbe && t("after.checkProbe")}
          </AlertDescription>
        </Alert>
      )}
      {/* Before the results, which are long: it needs nothing cleared first. */}
      <div className="flex flex-wrap gap-2">
        {toCheck ? (
          <ProbeSeenButton />
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={openMeasure}>
              <RotateCcw data-icon="inline-start" />
              {t("again")}
            </Button>
            {checkProbe && (
              <Link
                to="/prepare"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("after.correctPlace")}
              </Link>
            )}
          </>
        )}
      </div>
      <MeasureMap world={world} programs={[]} />
      {reports.map((report) => (
        <PieceResult key={report.plateId} report={report} />
      ))}
      <UnmeasuredList reports={reports} />
      <TouchedOnceList reports={reports} />
      <div className="flex flex-wrap gap-2">
        <ReasonButton
          label={t("after.apply")}
          reason={applyReason()}
          size="sm"
          onClick={apply}
        >
          <Check data-icon="inline-start" />
          {t("after.apply")}
        </ReasonButton>
        <CloseButton />
      </div>
    </StageCard>
  )
}
