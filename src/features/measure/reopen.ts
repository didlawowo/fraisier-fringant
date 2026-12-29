import { stableJson } from "@/domain/pcb/operation-data"
import type { Plate } from "@/domain/plate/plate"
import {
  checkpointOf,
  resumeFrom,
  resumeProgram,
} from "@/domain/probing/tasks/measure/checkpoint"
import { nextShots } from "@/domain/probing/tasks/measure/plan"
import { programFor } from "@/domain/probing/tasks/measure/program"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"
import { planCheck } from "@/domain/probing/tasks/measure/quick-check"
import type {
  CheckPiece,
  CheckPlan,
} from "@/domain/probing/tasks/measure/quick-check"
import type { World } from "@/domain/probing/tasks/measure/world"
import type { MeasureRecord } from "@/formats/project/measure-record"
import type { Measure } from "./measure-store"

export type FollowUp =
  | {
      kind: "check"
      kept: World
      plan: CheckPlan
      results: readonly CheckPiece[]
    }
  | { kind: "resume" }
  | { kind: "target"; target: string; kept: World }

export function reopen(
  record: MeasureRecord,
  context: MeasureContext,
  fresh: World,
  skipped: boolean
) {
  const { checkpoint, ball, target } = record
  const restored = resumeFrom(checkpoint, {
    world: fresh,
    key: placementKey(context.plates),
  })
  if (!restored.ok || ball !== fresh.ball) return { kind: "changed" } as const
  const kept = restored.value
  if (checkpoint.interrupted) {
    if (target && target !== checkpoint.interrupted)
      return { kind: "changed" } as const
    const start = target ? onlyTarget(fresh, kept, target) : kept
    const next = target
      ? targetProgram(context, start, target)
      : resumeProgram(context, start, checkpoint.interrupted)
    const mode: FollowUp = target
      ? { kind: "target", target, kept }
      : { kind: "resume" }
    return { kind: "resume", mode, start, next } as const
  }
  if (skipped) return { kind: "unverified" } as const
  return {
    kind: "check",
    kept,
    plan: planCheck(context, fresh),
    results: [],
  } as const
}

export function checkRows({
  plan,
  results,
}: Extract<FollowUp, { kind: "check" }>) {
  return [
    ...results.map(({ plateId, name, status, edges, top }) => {
      const offsets = [top, ...edges.map((edge) => edge.off)].filter(
        (value) => value !== null
      )
      return {
        plateId,
        name,
        status,
        delta: offsets.length ? Math.max(...offsets.map(Math.abs)) : null,
        remeasure: status !== "same",
      }
    }),
    ...plan.unreachable.map((piece) => ({
      ...piece,
      status: "unreachable" as const,
      delta: null,
      remeasure: true,
    })),
  ]
}

// Keep every neighbour as an obstacle, without relying on any of its old readings.
export function onlyTarget(base: World, measured: World, id: string): World {
  return {
    ...base,
    pieces: base.pieces.map((piece) =>
      piece.plateId === id
        ? (measured.pieces.find((other) => other.plateId === id) ?? piece)
        : piece
    ),
  }
}

export function targetProgram(
  context: MeasureContext,
  world: World,
  target: string
) {
  const shots = nextShots(
    world,
    (tried) =>
      tried.every(
        (shot) =>
          shot.plateId === target &&
          shot.touches.every((touch) => touch.wall.plateId === target)
      ) && programFor(context, world, tried) !== null
  )
  if (!shots) return null
  const plate = programFor(context, world, shots)
  return plate ? { shots, plate } : null
}

export function verifiedReadings(
  mode: Extract<FollowUp, { kind: "check" }>,
  fresh: World
) {
  let kept = mode.kept
  for (const row of checkRows(mode)) {
    if (row.remeasure) kept = onlyTarget(kept, fresh, row.plateId)
  }
  return kept
}

export function recordAfter(
  measure: Measure,
  key: string
): MeasureRecord | null {
  const { world, followUp, interrupted, endedAt } = measure
  if (endedAt === null) return null
  let saved = world
  let target: string | undefined
  if (followUp?.kind === "check") {
    if (measure.status !== "finished") return null
    saved = verifiedReadings(followUp, measure.start)
  } else if (followUp?.kind === "target") {
    saved = onlyTarget(followUp.kept, world, followUp.target)
    if (interrupted) target = followUp.target
  }
  return {
    checkpoint: checkpointOf({ world: saved, key, interrupted, at: endedAt }),
    ball: world.ball,
    ...(target && { target }),
  }
}

/** What of the plates a measure relies on: a change to any of it ends the measure. */
export const placementKey = (plates: readonly Plate[]) =>
  stableJson(
    plates.map(({ id, setup }) => [
      id,
      setup.stock,
      setup.stockAnchor,
      setup.stockTurn,
      setup.deviceId,
      setup.anchors?.anchors.map((anchor) => anchor.machinePosition),
      setup.fixtures.map((fixture) => [
        fixture.id,
        fixture.definition.id,
        fixture.definition.kind,
        fixture.definition.model,
        fixture.enabled,
        fixture.position,
        fixture.rotation,
        fixture.fromPhoto === true,
      ]),
    ])
  )
