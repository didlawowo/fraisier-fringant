import i18n from "i18next"
import type { TFunction } from "i18next"
import type {
  PieceReport,
  Reason,
  Unmeasured,
} from "@/domain/probing/tasks/measure/report"
import type { MeasureStop } from "./measure-store"

export type MeasureT = TFunction<"measure">

/** A number with as many decimals as asked, in the interface's language. */
export const decimals = (value: number, digits: number) =>
  value.toLocaleString(i18n.language, {
    useGrouping: false,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

export const mm = (value: number) => decimals(value, 2)

/** A value that differs, with its sign, mm. */
const signed = (value: number) => (value > 0 ? "+" : "") + mm(value)

export function stopText(stop: MeasureStop, t: MeasureT): string {
  if (stop.code === "refused")
    return t("stops.refused", { reason: stop.reason }).trim()
  if (stop.code === "job")
    return [t("stops.job"), stop.message].filter(Boolean).join(" ")
  if (stop.code !== "anomaly") return t(`stops.${stop.code}`)
  const { anomaly } = stop
  if (anomaly.code === "count") return t("stops.count", { ...anomaly })
  return t(`stops.${anomaly.code}`, {
    piece: anomaly.piece,
    off: mm(anomaly.off),
  })
}

export function wallText(
  { wall }: Pick<Unmeasured, "wall">,
  t: MeasureT
): string {
  const side = t(`walls.${wall.side}`)
  return wall.cutout === null
    ? side
    : t("walls.of", { number: wall.cutout + 1, side })
}

export const reasonText = (reason: Reason, t: MeasureT): string =>
  t(`reasons.${reason.code}`, {
    name: "name" in reason ? reason.name : undefined,
  })

export type Fact = { readonly label: string; readonly value: string }

/** What a piece's report says, a line each; what was not measured says so. */
export function pieceFacts(report: PieceReport, t: MeasureT): Fact[] {
  const { estimate, moved, top, thickness } = report
  const { width, depth, cutouts, turn } = estimate
  const size = (value: number, measured: boolean) =>
    measured ? mm(value) : t("after.notMeasured")
  const facts: Fact[] = [
    {
      label: t("after.size"),
      value: `${size(width.value, width.measured)} × ${size(depth.value, depth.measured)}`,
    },
    {
      label: t("after.moved"),
      value: moved
        .map((value, axis) => {
          const name = ["X", "Y"][axis]
          return `${name} ${value === null ? t("after.notMeasured") : signed(value)}`
        })
        .join(", "),
    },
    {
      label: t("after.turn"),
      value: turn === null ? t("after.notTold") : `${mm(turn)}°`,
    },
  ]
  for (const [index, cut] of cutouts.entries()) {
    const sizes = `${mm(cut.width)} × ${mm(cut.depth)}`
    facts.push({
      label: t("after.cutout", { number: index + 1 }),
      value: cut.untouched.length
        ? `${sizes} (${t(cut.touched.length ? "after.partly" : "after.notMeasured")})`
        : sizes,
    })
  }
  if (!top)
    return [...facts, { label: t("after.top"), value: t("after.notMeasured") }]
  return [
    ...facts,
    { label: t("after.topMeasured"), value: mm(top.mean) },
    { label: t("after.thicknessEntered"), value: mm(thickness) },
  ]
}

/** The heights a top was touched at, and what they say of it; none when it was not touched. */
export function heightFacts({ top, slope }: PieceReport, t: MeasureT): Fact[] {
  if (!top) return []
  return [
    {
      label: t("after.heights"),
      value: top.touches
        .map(
          ({ at, z }) => `(${at[0].toFixed(0)}, ${at[1].toFixed(0)}) ${mm(z)}`
        )
        .join(" · "),
    },
    {
      label: t("after.slope"),
      value: slope ? `${mm(slope.degrees)}°` : t("after.slopeNotTold"),
    },
    {
      label: t("after.flatness"),
      value:
        top.flatness === null
          ? t("after.flatnessNotTold")
          : `${mm(top.flatness)}`,
    },
  ]
}

/** What the project does not take from a report, or what to look at on the piece. */
export function pieceNotes(report: PieceReport, t: MeasureT): string[] {
  const { estimate, top, rest, thickness } = report
  const notes: string[] = []
  const { turn, turnConfirmed, width, depth, skew, burrs } = estimate
  for (const { wall, reading, off } of burrs) {
    const [x, y] =
      wall.axis === 0
        ? [reading.at, reading.across]
        : [reading.across, reading.at]
    notes.push(
      t(off > 0 ? "after.burr" : "after.nick", {
        x: x.toFixed(0),
        y: y.toFixed(0),
        off: mm(Math.abs(off)),
      })
    )
  }
  if (skew !== null && skew >= 0.05)
    notes.push(t("after.skew", { skew: mm(skew) }))
  if (turn !== null) {
    const half = Math.hypot(width.value, depth.value) / 2
    const shift = half * Math.abs(Math.sin((turn * Math.PI) / 180))
    if (shift >= 0.01)
      notes.push(
        t(turnConfirmed ? "after.turnTaken" : "after.turnKept", {
          degrees: mm(turn),
          shift: mm(shift),
        })
      )
  }
  if (top)
    notes.push(
      t("after.thickness", {
        thickness: mm(thickness),
        gap: signed(top.mean - rest - thickness),
      })
    )
  return notes
}
