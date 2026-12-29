import type { World } from "@/domain/probing/tasks/measure/world"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"
import type { FollowUp } from "./reopen"
import { useEffect, useMemo } from "react"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { DEFAULT_KIT, kitForPlate } from "@/domain/fixtures/catalog"
import type { Plate } from "@/domain/plate/plate"
import { PROBING_STRATEGIES } from "@/domain/probing/strategies"
import { forecast } from "@/domain/probing/tasks/measure/sequence"
import type { MeasureProgram } from "@/domain/probing/tasks/measure/sequence"
import { worldOf } from "@/domain/probing/tasks/measure/world"
import type { Tool } from "@/domain/tools/tool"
import { defaultProbe } from "@/features/probing/probe-tools"
import { measureStore, placementKey } from "./measure-store"

/** The library's probe a measure uses: the one the Probing picker takes for a Boss center. */
export function probeFor(plates: readonly Plate[], tools: readonly Tool[]) {
  const plate = plates.find((each) => each.setup.stock)
  const machine = plate && kitForPlate(plate).probing
  const strategy = PROBING_STRATEGIES.find(({ id }) => id === "boss-center")
  if (!plate || !machine || !strategy) return undefined
  return defaultProbe(strategy, plate, tools, machine) ?? undefined
}

/**
 * Plans the measure that was asked for from the plates as they are, again each time they change
 * before it runs, or says what must be settled first. One program at a time, so the window
 * stays responsive.
 */
export function useMeasurePlanner(open: boolean): void {
  const plates = useWorkspace((state) => state.plates)
  const tools = useWorkspace((state) => state.tools)
  const key = useMemo(() => placementKey(plates), [plates])
  useEffect(() => {
    if (!open) return
    const holding = plates.find((plate) => plate.setup.stock)
    const kit = holding ? kitForPlate(holding) : DEFAULT_KIT
    const probe = probeFor(plates, tools)
    const found = worldOf(plates, kit, probe)
    if (!found.ok || !probe) {
      const missing = found.ok ? [] : found.missing
      measureStore.setState(() => ({ status: "opening", missing }))
      return
    }
    measureStore.setState(() => ({ status: "opening", missing: [] }))
    const context = { plates, kit, probe }
    const steps = forecast(context, found.world)
    const planned: MeasureProgram[] = []
    let world = found.world
    let timer = 0
    const advance = () => {
      const step = steps.next()
      if (!step.done) {
        planned.push(step.value.program)
        world = step.value.world
        timer = window.setTimeout(advance)
        return
      }
      prepareMeasure(context, found.world, planned, world)
    }
    timer = window.setTimeout(advance)
    return () => window.clearTimeout(timer)
    // The plates change with every edit; only what the measure relies on plans it again.
  }, [open, key, tools])
}

export function prepareMeasure(
  context: MeasureContext,
  start: World,
  programs: readonly MeasureProgram[],
  world: World,
  followUp?: FollowUp
) {
  measureStore.setState(() => ({
    status: "planned",
    id: crypto.randomUUID(),
    key: placementKey(context.plates),
    followUp,
    context,
    start,
    world: start,
    forecast: { programs, world },
    next: programs.at(0) ?? null,
    sent: false,
    done: [],
    read: [],
    atSensor: null,
    connection: null,
    stop: null,
    interrupted: null,
    startedAt: null,
    endedAt: null,
    applied: false,
  }))
}
