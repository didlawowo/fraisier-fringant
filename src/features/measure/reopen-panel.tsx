import { useMemo, useState, useSyncExternalStore } from "react"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { StageCard } from "@/features/job/stage-card"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { worldOf } from "@/domain/probing/tasks/measure/world"
import { measureSeconds } from "@/domain/probing/tasks/measure/overview"
import { recordOf, watchRecord } from "@/formats/project/measure-record"
import { reportOf } from "@/domain/probing/tasks/measure/report"
import { mm, stopText, reasonText } from "./measure-facts"
import { closeMeasure, openMeasure, useMeasure } from "./measure-store"
import { useProbeToCheck } from "./probe-check"
import { ProbeSeenButton } from "./probe-seen-button"
import {
  checkRows,
  verifiedReadings,
  placementKey,
  reopen,
  targetProgram,
} from "./reopen"
import {
  prepareFollowing,
  prepareMeasure,
  probeFor,
} from "./use-measure-planner"

const skipped = new WeakSet<object>()

export function ReopenPanel({ children }: { children: ReactNode }) {
  const { t } = useTranslation("measure")
  const measure = useMeasure()
  const toCheck = useProbeToCheck()
  const profile = useWorkspace((state) => state.project.profile)
  const plates = useWorkspace((state) => state.plates)
  const tools = useWorkspace((state) => state.tools)
  const [, refresh] = useState(0)
  const stopped = measure?.status === "stopped"
  const finished = measure?.status === "finished"
  const check =
    (finished || stopped) && measure.followUp?.kind === "check"
      ? measure.followUp
      : null
  const saved = useSyncExternalStore(watchRecord, () => recordOf(profile))
  const record =
    !measure || (finished && check) || (stopped && !check) ? saved : null
  const skip = !!record && skipped.has(record)
  const offer = useMemo(() => {
    if (!record) return null
    const holding = plates.find((plate) => plate.setup.stock)
    const probe = probeFor(plates, tools)
    if (record.checkpoint.key !== placementKey(plates))
      return { kind: "changed" } as const
    if (!holding || !probe) return { kind: "missing" } as const
    const kit = kitForPlate(holding)
    const made = worldOf(plates, kit, probe)
    if (!made.ok) return { kind: "missing" } as const
    const context = { plates, kit, probe }
    const fresh = made.world
    return { ...reopen(record, context, fresh, skip), context, fresh }
  }, [record, plates, tools, skip])
  const again = (
    <Button size="sm" variant="outline" onClick={openMeasure}>
      {t("again")}
    </Button>
  )
  const close = (
    <Button size="sm" variant="outline" onClick={closeMeasure}>
      {t("close")}
    </Button>
  )
  if (stopped && check)
    return (
      <StageCard title={t("after.stopped")}>
        {measure.stop && <p>{stopText(measure.stop, t)}</p>}
        <p>{t("after.checkProbe")}</p>
        {toCheck ? <ProbeSeenButton /> : again}
        {close}
      </StageCard>
    )
  if (toCheck && !stopped)
    return (
      <StageCard title={t("after.stopped")} description={t("after.checkProbe")}>
        <ProbeSeenButton />
      </StageCard>
    )
  if (!offer || toCheck) return children
  if (offer.kind === "changed" || offer.kind === "missing")
    return (
      <>
        <StageCard
          title={t("reopen.title")}
          description={t(`reopen.${offer.kind}`)}
        >
          {again}
          {check && close}
        </StageCard>
        {stopped && children}
      </>
    )
  if (offer.kind === "unverified")
    return (
      <>
        <StageCard title={t("reopen.unverified")} />
        {children}
      </>
    )
  const { context, fresh } = offer
  if (offer.kind === "resume") {
    const { next, start, mode } = offer
    return (
      <>
        <StageCard title={t("reopen.resume")}>
          {next ? (
            <Button
              size="sm"
              onClick={() => prepareFollowing(context, start, next, mode)}
            >
              {t("reopen.resume")}
            </Button>
          ) : (
            <p>{t("before.unreachable")}</p>
          )}
          {again}
        </StageCard>
        {stopped && children}
      </>
    )
  }
  const mode = check ?? offer
  const { programs } = mode.plan
  const seconds = measureSeconds(programs, context.kit.probing?.pace)
  const duration =
    seconds === null
      ? t("noDuration")
      : t("minutes", { minutes: Math.max(1, Math.ceil(seconds / 60)) })
  const reports = mode.plan.unreachable.length ? reportOf(fresh, false) : []
  const reasonFor = (id: string) => {
    const reason = reports.find((piece) => piece.plateId === id)?.unmeasured[0]
      ?.reason
    return reason ? reasonText(reason, t) : null
  }
  return (
    <StageCard
      title={t("reopen.title")}
      description={
        !check && t("reopen.summary", { count: programs.length, duration })
      }
    >
      {checkRows(mode).map((row) => (
        <div key={row.plateId} className="flex flex-col gap-2">
          <p>
            {row.name} — {t(`reopen.${row.status}`)}{" "}
            {row.status === "unreachable" && reasonFor(row.plateId)}
            {row.delta !== null && t("reopen.delta", { delta: mm(row.delta) })}
          </p>
          {row.remeasure && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const next = targetProgram(context, fresh, row.plateId)
                const kept = verifiedReadings(mode, fresh)
                prepareFollowing(context, fresh, next, {
                  kind: "target",
                  target: row.plateId,
                  kept,
                })
              }}
            >
              {t("reopen.remeasure", { name: row.name })}
            </Button>
          )}
        </div>
      ))}
      {!check && programs.length > 0 && (
        <Button
          size="sm"
          onClick={() => prepareMeasure(context, fresh, programs, fresh, mode)}
        >
          {t("reopen.prepare")}
        </Button>
      )}
      {!check && record && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            skipped.add(record)
            refresh((n) => n + 1)
          }}
        >
          {t("reopen.skip")}
        </Button>
      )}
      {check && close}
      {again}
    </StageCard>
  )
}
