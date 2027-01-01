import { useEffectEvent, useEffect, useRef, useState } from "react"
import { shownText } from "@/i18n/renderer"
import { useTranslation } from "react-i18next"
import { useCompiledPlate } from "@/app/workspace/workspace-context"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { DeviceCamera } from "@/components/workspace/device-camera"
import { centreKey, cutter } from "@/domain/cutting/contour-setup"
import { nudge } from "@/domain/cutting/dry-run"
import { useRunChecklist } from "@/features/job/job-hooks"
import { useCompiledProgramCheck } from "@/features/job/program-check"
import { SimulatedCamera } from "@/features/viewer/simulated-camera"
import { isJobActive, toDisplayName } from "@/machine/contract"
import {
  useFreshTelemetry,
  useMachineSnapshot,
  useProgramCheck,
  useRunProgram,
  useStopMachine,
} from "@/platform/machine"
import {
  confirmCentre,
  forgetCentre,
  markDryRun,
  useConfirmedCentre,
} from "./centre-store"
import type { Contour } from "./use-contour"

type Session = {
  connection: string
  key: string
  index: number
  pending: string | null
  dirty: boolean
  previous: string | null
}

const arrows = [
  [ArrowLeft, "cut.left", -0.1, 0],
  [ArrowUp, "cut.back", 0, 0.1],
  [ArrowDown, "cut.front", 0, -0.1],
  [ArrowRight, "cut.right", 0.1, 0],
] as const

/** Only click handlers send programs. Telemetry may acknowledge or interrupt one, never start one. */
export function CentreCheck({
  contour,
  editing,
}: {
  contour: Contour
  editing: boolean
}) {
  const { t } = useTranslation("prepare")
  const { plate, run: prepared } = contour
  const { operation, source, plan, key, extra, tool, commit } = contour
  const [session, set] = useState<Session | null>(null)
  const confirmed = useConfirmedCentre(operation.id)
  const [interrupted, interrupt] = useState(false)
  const [cancelled, cancel] = useState<string | null>(null)
  const lock = useRef(false)
  const { connection, job, availability, features } = useMachineSnapshot()
  const telemetry = useFreshTelemetry()
  const run = useRunProgram()
  const stop = useStopMachine()
  const compiled = useCompiledPlate(prepared.plate)
  const checklist = useRunChecklist(
    prepared.plate,
    compiled,
    useCompiledProgramCheck(compiled),
    false,
    prepared.neighbours
  )
  const count = plan?.marks.length ?? 0
  const index = session?.index ?? -1
  const next = index + 1
  const following = next === count ? plan?.retract : plan?.marks[next]?.program
  const repeat = plan?.marks[index]?.program
  const forward = useProgramCheck(following ?? null)
  const replay = useProgramCheck(repeat ?? null)
  const healthy =
    connection.status === "connected" &&
    !!connection.id &&
    !!telemetry &&
    telemetry.state !== "Alarm" &&
    !telemetry.alarm &&
    !telemetry.estop
  const blocked =
    !healthy ||
    !checklist.ready ||
    !!extra.length ||
    !tool ||
    !cutter(tool) ||
    editing ||
    operation.suppressed ||
    !plan
  const pending = session?.pending
  const busy = !!pending || run.isPending || stop.isPending
  const finished = !!session && index === count && !busy

  function halt() {
    lock.current = false
    set(null)
    interrupt(true)
    if (pending) cancel(pending)
  }

  // Stop may be requested while the host is still accepting the program.
  // Match its UUID before issuing Stop so another job is never interrupted.
  const haltCurrent = useEffectEvent(halt)
  const stopOnce = useRef<string | null>(null)
  useEffect(() => {
    if (!cancelled || job?.id !== cancelled) return
    if (!isJobActive(job)) {
      cancel(null)
      return
    }
    if (availability.stop.allowed && stopOnce.current !== cancelled) {
      stopOnce.current = cancelled
      stop.mutate(undefined, { onError: (e) => toast.error(e.message) })
    }
  }, [cancelled, job, availability.stop.allowed, stop])
  useEffect(() => {
    if (confirmed !== key) forgetCentre(operation.id)
    if (!session) return
    if (
      !healthy ||
      connection.id !== session.connection ||
      session.key !== key
    ) {
      haltCurrent()
      return
    }
    if (!pending) {
      if (job?.id !== session.previous || job.phase !== "completed")
        haltCurrent()
      return
    }
    if (job?.id === pending) {
      if (job.phase === "completed") {
        lock.current = false
        set({ ...session, pending: null, previous: pending })
      } else if (!isJobActive(job) || job.phase === "paused") haltCurrent()
      return
    }
    if ((job?.id ?? null) !== session.previous) haltCurrent()
  }, [session, healthy, connection.id, key, job, confirmed, operation.id])
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => haltCurrent(), 60000)
    return () => window.clearTimeout(timer)
  }, [pending])

  function send(
    target: number,
    program: string | null | undefined,
    checked: boolean
  ) {
    if (
      !program ||
      !checked ||
      lock.current ||
      busy ||
      !connection.id ||
      !healthy ||
      !availability.run.allowed ||
      blocked
    )
      return
    cancel(null)
    lock.current = true
    const id = crypto.randomUUID()
    markDryRun(id, target === count ? "end" : "mark")
    forgetCentre(operation.id)
    interrupt(false)
    set({
      connection: connection.id,
      key,
      index: target,
      pending: id,
      dirty: false,
      previous: job?.id ?? null,
    })
    run.mutate(
      {
        id,
        name: toDisplayName(t("cut.dryName"), "Contour"),
        source: program,
        assists: null,
        keepTool: true,
      },
      {
        onError: (e) => {
          lock.current = false
          set(null)
          interrupt(true)
          toast.error(e.message)
        },
      }
    )
  }
  function shift(dx: number, dy: number) {
    if (!session || busy) return
    const moved = nudge(plate, source, [dx, dy])
    if (moved.ok && commit(moved.value))
      set({ ...session, dirty: true, key: centreKey(plate, moved.value, tool) })
  }
  const rejection =
    forward.data && !forward.data.ok
      ? forward.data.error
      : forward.error?.message
  // While a program runs the machine is busy, which is no problem to report.
  const reason = busy ? null : (checklist.blocker ?? rejection)
  return (
    <>
      <p className="font-numeric">{t("cut.notice")}</p>
      {reason && <p>{reason}</p>}
      {cancelled && job?.id === cancelled && isJobActive(job) && (
        <Button
          variant="destructive"
          disabled={!availability.stop.allowed || stop.isPending}
          onClick={() =>
            stop.mutate(undefined, { onError: (e) => toast.error(e.message) })
          }
        >
          {t("cut.stop")}
        </Button>
      )}
      {interrupted && <p role="alert">{t("cut.ended")}</p>}
      {confirmed === key && <p>{t("cut.confirmed")}</p>}
      <Button
        disabled={!!session || busy || blocked || !forward.data?.ok}
        onClick={() => send(0, following, !!forward.data?.ok)}
      >
        {t("cut.dry")}
      </Button>
      {session && (
        <Dialog open>
          <DialogContent
            showCloseButton={false}
            className="flex max-h-[90vh] flex-col sm:max-w-2xl"
          >
            <Button variant="destructive" className="shrink-0" onClick={halt}>
              {t("cut.stop")}
            </Button>
            <DialogTitle>
              {index === count
                ? t("cut.raise")
                : t("cut.mark", { number: index + 1, total: count })}
            </DialogTitle>
            {features?.camera === true && (
              <DeviceCamera
                device={connection.device}
                available
                variant="overlay"
                autoStart
                className="w-full shrink-0"
                simulated={
                  <SimulatedCamera
                    shown={compiled && { plate: prepared.plate, compiled }}
                  />
                }
              />
            )}
            <div className="flex flex-col gap-3 overflow-y-auto">
              {finished ? (
                <Button
                  onClick={() => {
                    confirmCentre(operation.id, key)
                    set(null)
                  }}
                >
                  {t("cut.confirm")}
                </Button>
              ) : (
                <>
                  {index < count && (
                    <>
                      <p>{t("cut.move")}</p>
                      <div className="flex gap-2">
                        {arrows.map(([Arrow, label, x, y]) => (
                          <Button
                            variant="outline"
                            size="icon"
                            key={label}
                            aria-label={t(label)}
                            disabled={busy}
                            onClick={() => shift(x, y)}
                          >
                            <Arrow />
                          </Button>
                        ))}
                      </div>
                      {extra.map((item, i) => (
                        <p key={i}>{shownText(item.message)}</p>
                      ))}
                      {reason && <p>{reason}</p>}
                      <Button
                        variant="outline"
                        disabled={busy || blocked || !replay.data?.ok}
                        onClick={() => send(index, repeat, !!replay.data?.ok)}
                      >
                        {t("cut.again")}
                      </Button>
                      <Button
                        disabled={
                          busy || blocked || session.dirty || !forward.data?.ok
                        }
                        onClick={() =>
                          send(next, following, !!forward.data?.ok)
                        }
                      >
                        {t(next === count ? "cut.raise" : "cut.next")}
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
