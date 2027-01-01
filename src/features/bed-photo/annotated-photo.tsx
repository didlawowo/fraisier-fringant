import { useEffect, useRef } from "react"
import type { PointerEvent } from "react"
import { cn } from "cn"
import type { BedClamp, BedPiece } from "@/domain/fixtures/bed-pieces"
import { turnedCorners } from "@/domain/fixtures/bed-obstacles"
import type { TurnedArea } from "@/domain/fixtures/bed-obstacles"
import type { BedPicture, PlanePoint } from "@/domain/fixtures/bed-photo"
import {
  cutFrameOf,
  frameOf,
  movedFrame,
  pulledFrame,
} from "@/domain/fixtures/drawn-pieces"
import type { PhotoFrame, PulledSides } from "@/domain/fixtures/drawn-pieces"
import { shownText } from "@/i18n/renderer"

/** The size of the names drawn on the photo, in bed millimetres. */
const NAME = 9

/** How what is left out is drawn. */
const FAINT = "opacity-50 [stroke-dasharray:4]"

/** A, B … Z, then AA: a bed can hold more than an alphabet of screws. */
export const letterOf = (index: number): string =>
  (index >= 26 ? letterOf(Math.floor(index / 26) - 1) : "") +
  String.fromCharCode(65 + (index % 26))

/** Something of the photo that can be picked on it, and how it is drawn. */
export type Marked<T> = {
  readonly item: T
  readonly name: string
  /** Whether it is taken: what is left out is faint. */
  readonly taken: boolean
  readonly onPick: () => void
}

/** What the mouse does to a frame: `cut` is the key of a piece's cut-out, null for the piece itself. */
export type FrameEdit = {
  /** What is selected on the piece; undefined when the piece is not. */
  readonly selected: string | null | undefined
  /** The colour of its material, once it is chosen. */
  readonly color?: string
  readonly onSelect: (cut: string | null) => void
  readonly onShape: (cut: string | null, frame: PhotoFrame) => void
  readonly onRemove: (cut: string | null) => void
}

/** The side of a handle, and how far the mouse moves before a click is a pull, in bed millimetres. */
const HANDLE = 5
const PULL = 1

const HANDLES: readonly { sides: PulledSides; cursor: string }[] = [
  { sides: [-1, 0], cursor: "cursor-ew-resize" },
  { sides: [1, 0], cursor: "cursor-ew-resize" },
  { sides: [0, -1], cursor: "cursor-ns-resize" },
  { sides: [0, 1], cursor: "cursor-ns-resize" },
  { sides: [-1, 1], cursor: "cursor-nwse-resize" },
  { sides: [1, -1], cursor: "cursor-nwse-resize" },
  { sides: [1, 1], cursor: "cursor-nesw-resize" },
  { sides: [-1, -1], cursor: "cursor-nesw-resize" },
]

type Area = BedPicture["area"]

/** Gives what pulls a frame once the mouse is pressed: `shape` is the frame for a distance. */
type Pull = (
  shape: (by: PlanePoint) => PhotoFrame,
  onShape: (frame: PhotoFrame) => void,
  /** The press, and a click that moved nothing. */
  onPress?: () => void,
  onPick?: () => void
) => (event: PointerEvent<SVGElement>) => void

/** Follows the mouse on the window: the frames may be redrawn in another order meanwhile. */
function usePull(area: Area): Pull {
  const stop = useRef<(() => void) | null>(null)
  useEffect(() => () => stop.current?.(), [])
  return (shape, onShape, onPress, onPick) => (event) => {
    const box = event.currentTarget.ownerSVGElement?.getBoundingClientRect()
    if (event.button !== 0 || !box || stop.current) return
    const scale = (area.max[0] - area.min[0]) / box.width
    const { clientX: fromX, clientY: fromY, pointerId } = event
    let moved = false
    const move = (to: globalThis.PointerEvent) => {
      if (to.pointerId !== pointerId) return
      const by: PlanePoint = [
        (to.clientX - fromX) * scale,
        (fromY - to.clientY) * scale,
      ]
      if (!moved && Math.hypot(...by) < PULL) return
      moved = true
      onShape(shape(by))
    }
    const end = (to: globalThis.PointerEvent) => {
      if (to.pointerId !== pointerId) return
      stop.current?.()
      if (!moved && to.type === "pointerup") onPick?.()
    }
    stop.current = () => {
      stop.current = null
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", end)
      window.removeEventListener("pointercancel", end)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", end)
    window.addEventListener("pointercancel", end)
    onPress?.()
  }
}

/** Where a frame is on the drawing, whose axis runs down from the photo's back. */
const drawnAt = ({ min, max }: PhotoFrame, area: Area) => ({
  x: min[0] - area.min[0],
  y: area.max[1] - max[1],
  width: max[0] - min[0],
  height: max[1] - min[1],
})

/** A frame on the photo that is dragged. */
function EditedFrame({
  frame,
  area,
  selected,
  color,
  dashed = false,
  onPointerDown,
}: {
  frame: PhotoFrame
  area: Area
  selected: boolean
  color?: string
  dashed?: boolean
  onPointerDown: (event: PointerEvent<SVGElement>) => void
}) {
  return (
    <rect
      {...drawnAt(frame, area)}
      strokeWidth={selected ? 3 : 2}
      strokeDasharray={dashed ? "6 4" : undefined}
      vectorEffect="non-scaling-stroke"
      fill={color}
      fillOpacity={color && 0.35}
      className={cn(
        "cursor-move touch-none stroke-primary",
        !color && (dashed ? "fill-transparent" : "fill-primary/15")
      )}
      onPointerDown={onPointerDown}
    />
  )
}

/** The handles and the cross of the selected frame, over all the rest. */
function FrameHandles({
  frame,
  area,
  pull,
  onShape,
  onRemove,
}: {
  frame: PhotoFrame
  area: Area
  pull: Pull
  onShape: (frame: PhotoFrame) => void
  onRemove: () => void
}) {
  const { x, y, width, height } = drawnAt(frame, area)
  // Beside a frame too small to hold it, on the side where the photo goes on.
  const small = Math.min(width, height) < HANDLE * 7
  const fits = x + width + HANDLE * 3 < area.max[0] - area.min[0]
  const beside = fits ? x + width + HANDLE * 1.8 : x - HANDLE * 1.8
  const crossX = small ? beside : x + width - HANDLE * 1.8
  const crossY = small ? y + height / 2 : y + HANDLE * 1.8
  return (
    <>
      {HANDLES.map(({ sides, cursor }) => (
        <rect
          key={sides.join()}
          x={x + ((sides[0] + 1) / 2) * width - HANDLE / 2}
          y={y + ((1 - sides[1]) / 2) * height - HANDLE / 2}
          width={HANDLE}
          height={HANDLE}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          className={cn("touch-none fill-background stroke-primary", cursor)}
          onPointerDown={pull(
            (by) => pulledFrame(frame, sides, by, area),
            onShape
          )}
        />
      ))}
      <g className="cursor-pointer" onClick={onRemove}>
        <circle
          cx={crossX}
          cy={crossY}
          r={HANDLE * 0.8}
          className="fill-destructive"
        />
        <path
          d={`M${crossX - 1.5} ${crossY - 1.5}l3 3m0 -3l-3 3`}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          className="stroke-background"
        />
      </g>
    </>
  )
}

/** A name on the photo, on a patch of its outline's colour so that it reads over anything. */
function Name({
  x,
  y,
  name,
  clamp = false,
}: {
  x: number
  y: number
  name: string
  clamp?: boolean
}) {
  const width = NAME * (0.7 + name.length * 0.65)
  return (
    <g className="pointer-events-none">
      <rect
        x={x - width / 2}
        y={y - NAME * 0.65}
        width={width}
        height={NAME * 1.3}
        rx={NAME * 0.25}
        className={clamp ? "fill-warning" : "fill-primary"}
      />
      <text
        x={x}
        y={y}
        fontSize={NAME}
        textAnchor="middle"
        dominantBaseline="central"
        className={
          clamp ? "fill-warning-foreground" : "fill-primary-foreground"
        }
      >
        {shownText(name)}
      </text>
    </g>
  )
}

/**
 * The bed's photo with the pieces, their cut-outs and the clamps outlined where it shows them.
 * `plane` is the photos on the bed's plane, and the pieces are those found with their tops on it:
 * their real places, which follow from their thickness, are off what the photo shows. The pieces
 * and their cut-outs are moved and resized there with the mouse; a click picks one, or a clamp.
 */
export function AnnotatedPhoto({
  plane,
  pieces,
  clamps,
  obstacles = [],
  holes = [],
  onAdd,
}: {
  plane: BedPicture
  pieces: readonly (Marked<BedPiece> & {
    /** The names of the cut-outs taken, by their keys. */
    readonly cutouts: ReadonlyMap<string, string>
    readonly edit: FrameEdit
  })[]
  clamps: readonly Marked<BedClamp>[]
  /** Those so `wide` that others lie within them are picked by their outline only. */
  obstacles?: readonly (Marked<TurnedArea> & { readonly wide: boolean })[]
  /** The bed's empty holes, where a click puts a screw. */
  holes?: readonly { readonly at: PlanePoint; readonly onPick: () => void }[]
  /** A click on the bed itself, where nothing is marked, in bed coordinates. */
  onAdd?: (point: PlanePoint) => void
}) {
  const { area, columns, rows, pixels } = plane
  const pull = usePull(area)
  const [width, height] = [area.max[0] - area.min[0], area.max[1] - area.min[1]]
  const cell = width / columns
  const draw = (canvas: HTMLCanvasElement | null) =>
    canvas
      ?.getContext("2d")
      ?.putImageData(
        new ImageData(new Uint8ClampedArray(pixels), columns, rows),
        0,
        0
      )
  /** The drawing's axes: millimetres from the photo's back left corner. */
  const left = (x: number) => x - area.min[0]
  const top = (y: number) => area.max[1] - y
  const look = (taken: boolean) => cn("cursor-pointer", !taken && FAINT)
  /** The smaller ones over the larger, so that one lying in another's place can be reached. */
  const drawn = [...pieces].sort(
    ({ item: a }, { item: b }) => b.width * b.depth - a.width * a.depth
  )
  return (
    <div
      className="relative overflow-hidden rounded-lg bg-muted"
      aria-hidden="true"
    >
      <canvas ref={draw} width={columns} height={rows} className="w-full" />
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={cn(
          "absolute inset-0 size-full",
          onAdd && "cursor-crosshair"
        )}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return
          const box = event.currentTarget.getBoundingClientRect()
          onAdd?.([
            area.min[0] + ((event.clientX - box.left) / box.width) * width,
            area.max[1] - ((event.clientY - box.top) / box.height) * height,
          ])
        }}
      >
        {drawn.map(({ item, name, taken, cutouts, edit, onPick }) => {
          const frame = frameOf(item)
          return (
            <g key={name} className={cn(!taken && FAINT)}>
              <EditedFrame
                frame={frame}
                area={area}
                color={edit.color}
                selected={edit.selected === null}
                onPointerDown={pull(
                  (by) => movedFrame(frame, by, area),
                  (shape) => edit.onShape(null, shape),
                  () => edit.onSelect(null),
                  onPick
                )}
              />
              {item.cutouts.map((cutout) => {
                const { key } = cutout
                const cutName = cutouts.get(key)
                if (!cutName) return null
                const cut = cutFrameOf(item, cutout)
                return (
                  <g key={key}>
                    <EditedFrame
                      frame={cut}
                      area={area}
                      dashed
                      selected={edit.selected === key}
                      onPointerDown={pull(
                        (by) => movedFrame(cut, by, area),
                        (shape) => edit.onShape(key, shape),
                        () => edit.onSelect(key)
                      )}
                    />
                    <Name
                      x={left((cut.min[0] + cut.max[0]) / 2)}
                      y={top((cut.min[1] + cut.max[1]) / 2)}
                      name={cutName}
                    />
                  </g>
                )
              })}
              <Name
                x={left(frame.min[0]) + NAME}
                y={top(frame.min[1]) - NAME}
                name={name}
              />
            </g>
          )
        })}
        {clamps.map(({ item: { match }, name, taken, onPick }) => {
          const [x, y] = [(match.x + 0.5) * cell, (match.y + 0.5) * cell]
          const turn = (Math.atan2(match.sin, match.cos) * 180) / Math.PI
          return (
            <g key={name} className={look(taken)} onClick={onPick}>
              <rect
                x={x - (match.length * cell) / 2}
                y={y - (match.width * cell) / 2}
                width={match.length * cell}
                height={match.width * cell}
                transform={`rotate(${turn} ${x} ${y})`}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                className="fill-warning/15 stroke-warning"
              />
              <Name x={x} y={y} name={name} clamp />
            </g>
          )
        })}
        {holes.map(({ at, onPick }) => (
          <circle
            key={at.join()}
            cx={left(at[0])}
            cy={top(at[1])}
            r={HANDLE / 2}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="cursor-pointer fill-transparent stroke-warning/60 hover:fill-warning/40"
            onClick={onPick}
          />
        ))}
        {obstacles.map(({ item, name, taken, wide, onPick }) => {
          const corners = turnedCorners(item)
          const highest = Math.max(...corners.map(([, y]) => y))
          return (
            <g key={name} className={look(taken)} onClick={onPick}>
              <polygon
                points={corners
                  .map(([x, y]) => `${left(x)},${top(y)}`)
                  .join(" ")}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                className={cn(
                  "stroke-warning",
                  wide ? "fill-none" : "fill-warning/15"
                )}
              />
              <Name
                x={left(item.centre[0])}
                y={Math.max(NAME, top(highest) - NAME)}
                name={name}
                clamp
              />
            </g>
          )
        })}
        {pieces.map(({ item, name, cutouts, edit }) => {
          const { selected } = edit
          if (selected === undefined) return null
          const cutout = item.cutouts.find(({ key }) => key === selected)
          if (selected !== null && !(cutout && cutouts.get(selected)))
            return null
          return (
            <FrameHandles
              key={name}
              frame={cutout ? cutFrameOf(item, cutout) : frameOf(item)}
              area={area}
              pull={pull}
              onShape={(shape) => edit.onShape(selected, shape)}
              onRemove={() => edit.onRemove(selected)}
            />
          )
        })}
      </svg>
    </div>
  )
}
