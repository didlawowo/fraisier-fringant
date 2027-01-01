import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useForm, useStore } from "@tanstack/react-form"
import { useTranslation } from "react-i18next"
import { toast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  useSelectedPlate,
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import type { BedHole } from "@/domain/fixtures/bed-heads"
import {
  bedClamps,
  bedPieces,
  doubtfulPieceCutouts,
  endForEnd,
} from "@/domain/fixtures/bed-pieces"
import type { BedPiece } from "@/domain/fixtures/bed-pieces"
import {
  cutoutKeys,
  drawnPieces,
  frameOf,
  isWithin,
  middleFrame,
} from "@/domain/fixtures/drawn-pieces"
import type { PhotoFrame, PieceEdit } from "@/domain/fixtures/drawn-pieces"
import type { PlanePoint } from "@/domain/fixtures/bed-photo"
import {
  headArea,
  photoScrew,
  countsAsScrew,
  mayHoldScrew,
  openHoles,
} from "@/domain/fixtures/bed-screws"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { fixtureSupportHeight } from "@/domain/fixtures/definitions"
import { formatMillimetres } from "@/domain/geometry/millimetres"
import {
  PHOTO_MATERIALS,
  UNSPECIFIED_PHOTO_MATERIAL,
  photoCommands,
  photoPlace,
} from "@/domain/plate/photo-plates"
import type { TakenPiece } from "@/domain/plate/photo-plates"
import { plateLabel } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import { dispatchAndKeep } from "@/features/history/auto-save"
import { proposedSize } from "@/domain/stock/trade-size"
import { StockSwatch } from "@/features/prepare/stock/stock-swatch"
import { usePlateBedSetup } from "@/features/prepare/fixtures/plate-fixtures"
import { AppDialog } from "@/features/shell/app-dialog"
import { currentDialog, openDialog } from "@/features/shell/dialogs"
import { shownText } from "@/i18n/renderer"
import { AnnotatedPhoto, letterOf } from "./annotated-photo"
import { useBedPicture } from "./bed-picture"
import type { FoundOnBed } from "./bed-picture"

/** A piece of the photo: those found on it first, then those the user drew. */
type PieceChoice = PieceEdit & {
  readonly taken: boolean
  /** The plate whose stock the piece is, or `NEW_PLATE`. */
  readonly onto: string
  /** The chosen material, null until one is: the photo does not tell it. */
  readonly material: string | null
  /** Millimetres; null while the photo's proposal stands, NaN while the field is empty. */
  readonly width: number | null
  readonly depth: number | null
  /** Millimetres; NaN while the field is empty. */
  readonly thickness: number
  /** The keys of the cut-outs left out. */
  readonly filled: readonly string[]
}

type ClampChoice = {
  readonly taken: boolean
  /** Whether it lies the other way round than first proposed. */
  readonly turned: boolean
}

/** What the photo shows over a hole of the bed, by the hole's place in what was found. */
type SeenHole = { readonly hole: BedHole; readonly index: number }

/** The share of the photo, and of a piece, that what is added starts as. */
const ADDED_SHARE = 0.3

const NEW_PLATE = "new"
/** How near, in mm, a plate's stock is to its piece to be on it already. */
const PLACED = 3

const MATERIAL_OPTIONS = [...PHOTO_MATERIALS, UNSPECIFIED_PHOTO_MATERIAL].map(
  ({ id, name, color }) => ({ value: id, label: name, color })
)

const letter = (index: number) => String.fromCharCode(65 + index)

/** Whether a point of the bed is over a piece. */
const isOver = ({ corner, width, depth }: BedPiece, [x, y]: PlanePoint) =>
  x > corner[0] &&
  y > corner[1] &&
  x < corner[0] + width &&
  y < corner[1] + depth

/** A plate whose stock is of a piece's size, and where the photo shows it. */
type Candidate = { readonly plate: Plate; readonly place: PlanePoint }

/** For each piece, the plates of the photo's device whose stock it can be, in their order. */
function candidatesOf(
  plates: readonly Plate[],
  found: FoundOnBed,
  pieces: readonly BedPiece[]
): Candidate[][] {
  const matches = plates.flatMap((plate): Candidate[] => {
    const { deviceId, stock } = plate.setup
    if (plate.example || !stock || deviceId !== found.deviceId) return []
    const place = photoPlace(plate.setup, found)
    return place ? [{ plate, place }] : []
  })
  return pieces.map((piece) =>
    matches.filter(({ plate: { setup }, place: [x, y] }) =>
      isOver(piece, [
        x + (setup.stock?.width ?? 0) / 2,
        y + (setup.stock?.depth ?? 0) / 2,
      ])
    )
  )
}

const isPlaced = ({ plate, place }: Candidate) => {
  const [x, y] = plate.setup.stockAnchor
  return Math.hypot(place[0] - x, place[1] - y) <= PLACED
}

/** The photo's pieces and clamps, chosen for plates on `plate`'s bed. */
function PieceChoices({
  plate,
  found,
  onClose,
}: {
  plate: Plate
  found: FoundOnBed
  onClose: () => void
}) {
  const { t } = useTranslation("prepare")
  const { t: history } = useTranslation("history")
  const id = useId()
  const workspace = useWorkspaceStore()
  const plates = useWorkspace((state) => state.plates)
  const { definitions } = usePlateBedSetup(plate)
  const { fixtures } = plate.setup
  const support = fixtureSupportHeight(fixtures, kitForPlate(plate).tableTop)
  const clamps = useMemo(
    () => bedClamps(found, definitions),
    [found, definitions]
  )
  /** The pieces where the photo shows them: as if their tops were on the bed's plane. */
  const seen = useMemo(() => bedPieces(found, []), [found])
  const candidates = useMemo(() => {
    const others = plates.filter(({ id: other }) => other !== plate.id)
    return candidatesOf([plate, ...others], found, seen)
  }, [plate, plates, found, seen])
  /** Whether a plate has its stock where the photo shows a piece. */
  const already = (index: number) => {
    if (index >= seen.length) return false
    if (candidates[index].length) return candidates[index].some(isPlaced)
    // A plate whose stock the photo shows elsewhere is not on this piece: it is to be moved.
    const elsewhere = new Set(
      candidates.flat().map(({ plate: { id: other } }) => other)
    )
    return plates.some(({ id: other, example, setup }) => {
      const { stock, stockAnchor } = setup
      if (example || !stock || elsewhere.has(other)) return false
      const { corner, width, depth } = seen[index]
      const x = corner[0] + width / 2 - stockAnchor[0]
      const y = corner[1] + depth / 2 - stockAnchor[1]
      return x > 0 && y > 0 && x < stock.width && y < stock.depth
    })
  }
  const holes = found.holes ?? []
  const form = useForm({
    defaultValues: useMemo(
      () => ({
        pieces: seen.map(({ square, doubtful }, index): PieceChoice => ({
          taken: square && !doubtful && !already(index),
          onto: candidates[index].at(0)?.plate.id ?? NEW_PLATE,
          frame: null,
          cuts: [],
          removed: false,
          material: null,
          width: null,
          depth: null,
          thickness: NaN,
          filled: doubtfulPieceCutouts(seen).flatMap((key) =>
            cutoutKeys(key, [])
          ),
        })),
        clamps: clamps.map((): ClampChoice => ({ taken: true, turned: false })),
        /** Null while the user has said nothing of the hole. */
        screws: holes.map((): boolean | null => null),
      }),
      // Deliberately not every dependency: what the dialog opens with
      []
    ),
    onSubmit: ({ value }) => {
      const taken = pieces.flatMap((piece, index) => {
        const choice = value.pieces[index]
        return isTaken(index) ? [{ piece, index, choice }] : []
      })
      const moved = taken.flatMap(({ piece, index }) => {
        const target = targetOf(index)
        return target ? [{ ...target, piece }] : []
      })
      const added = taken.flatMap(({ piece, index, choice }): TakenPiece[] => {
        if (targetOf(index)) return []
        const cutouts = piece.cutouts.filter(
          ({ key }) => !choice.filled.includes(key)
        )
        return [
          {
            name: t("bedPieces.piece", { number: numberOf(index) }),
            piece: { ...piece, cutouts },
            material:
              PHOTO_MATERIALS.find(
                ({ id: materialId }) => materialId === choice.material
              ) ?? UNSPECIFIED_PHOTO_MATERIAL,
            ...sizeOf(index),
            thickness: choice.thickness,
          },
        ]
      })
      const commands = photoCommands(
        plate.setup,
        {
          added,
          moved,
          clamps: clamps.flatMap(({ fixture }, index) => {
            const choice = value.clamps[index]
            if (!choice.taken) return []
            return [choice.turned ? endForEnd(fixture) : fixture]
          }),
          screws: screws.flatMap(({ hole, index }) =>
            isScrew(index)
              ? [photoScrew(hole.at, t("bedPieces.screwName"))]
              : []
          ),
          onBed: plates.flatMap(({ example, setup }) =>
            !example && setup.deviceId === found.deviceId ? setup.fixtures : []
          ),
          found: new Set(clamps.map(({ fixture }) => fixture.definition.id)),
        },
        t("bedPieces.notice")
      )
      if (!commands.ok) {
        toast.error(t("bedPieces.failed"), {
          description: shownText(commands.error),
        })
        return
      }
      const result = dispatchAndKeep(
        workspace,
        { type: "batch", commands: commands.value },
        history("autoPhoto"),
        (reason) =>
          toast.warning(
            history("autoSkipped", { name: history("autoPhoto") }),
            { description: shownText(reason) }
          )
      )
      if (!result.ok) {
        toast.error(t("bedPieces.failed"), {
          description: shownText(result.error),
        })
        return
      }
      onClose()
      toast.success(t("bedPieces.done", { count: taken.length }), {
        description: t("bedPieces.probeNext"),
        action: {
          label: t("toolbar.probing"),
          onClick: () => openDialog({ kind: "probing" }),
        },
      })
    },
  })
  const choices = useStore(form.store, (state) => state.values.pieces)
  const clampChoices = useStore(form.store, (state) => state.values.clamps)
  const screwChoices = useStore(form.store, (state) => state.values.screws)
  const chosen = (index: number): Candidate | undefined =>
    candidates
      .at(index)
      ?.find((entry) => entry.plate.id === choices[index].onto)
  const isTaken = (index: number) =>
    choices[index].taken && !choices[index].removed
  /** The pieces still there are numbered in their order. */
  const numberOf = (index: number) =>
    choices.slice(0, index + 1).filter(({ removed }) => !removed).length
  const tops = choices.map(({ thickness }, index) => {
    const setup = chosen(index)?.plate.setup
    if (setup?.stock) return setup.stockAnchor[2] + setup.stock.height
    return support + (thickness > 0 ? thickness : 0)
  })
  // Deliberately not every dependency: the heights and the user alone move pieces
  const standing = useMemo(() => bedPieces(found, tops), [found, tops.join()])
  const pieces = useMemo(
    () => drawnPieces(found, standing, choices, tops, seen),
    [standing, choices, seen]
  )
  /** The plate whose stock a piece is chosen to be; undefined for a new plate. */
  const targetOf = (index: number): Candidate | undefined => {
    const target = chosen(index)
    const stock = target?.plate.setup.stock
    if (!target || !stock || !choices[index].frame) return target
    // Where the user put the frame, not where the photo was read to show that stock.
    const { corner, width, depth } = pieces[index]
    return {
      ...target,
      place: [
        corner[0] + (width - stock.width) / 2,
        corner[1] + (depth - stock.depth) / 2,
      ],
    }
  }
  /** The pieces where the photo shows them, as corrected on it. */
  const shown = useMemo(
    () => drawnPieces(found, seen, choices, []),
    [found, seen, choices]
  )
  const there = pieces.filter(
    ({ doubtful }, index) =>
      !choices[index].removed && (!doubtful || choices[index].taken)
  )
  /**
   * A new plate's stock size: what was typed, or else what the photo proposes, which follows the
   * thickness as a thicker piece looks larger.
   */
  const sizeOf = (index: number) => {
    const { width, depth, cropped } = pieces[index]
    const choice = choices[index]
    return {
      width: choice.width ?? proposedSize(width, cropped),
      depth: choice.depth ?? proposedSize(depth, cropped),
    }
  }
  /** The same where their stock goes, which may be larger than the photo shows. */
  const placed = there.map((piece): BedPiece => {
    const index = pieces.indexOf(piece)
    const target = targetOf(index)
    const { width, depth } = target?.plate.setup.stock ?? sizeOf(index)
    if (!(width > 0 && depth > 0)) return piece
    const { corner } = piece
    const [x, y] = target?.place ?? [
      corner[0] + (piece.width - width) / 2,
      corner[1] + (piece.depth - depth) / 2,
    ]
    return {
      ...piece,
      corner: [x, y],
      width,
      depth,
      cutouts: piece.cutouts.map(({ key, cutout }) => ({
        key,
        cutout: {
          ...cutout,
          x: cutout.x + corner[0] - x,
          y: cutout.y + corner[1] - y,
        },
      })),
    }
  })
  const around = [...there, ...placed]
  const isScrew = (index: number) =>
    screwChoices[index] ?? countsAsScrew(holes[index], around)
  /** Those not under a piece or a clamp there is. */
  const clear = new Set(
    openHoles(
      holes,
      there,
      clamps.flatMap(({ fixture }, index) => {
        const { taken, turned } = clampChoices[index]
        if (!taken) return []
        return [turned ? endForEnd(fixture) : fixture]
      }),
      placed
    )
  )
  /** The holes a screw can be in, and those the user put one in, whatever covers it since. */
  const open = holes.flatMap((hole, index): SeenHole[] =>
    clear.has(hole) || screwChoices[index] ? [{ hole, index }] : []
  )
  /** Those that may hold one by the photo, or do by the user. */
  const screws = open.filter(
    ({ hole, index }) => mayHoldScrew(hole) || isScrew(index)
  )
  const bare = open.filter((entry) => !screws.includes(entry))
  const toggleScrew = (index: number) =>
    form.setFieldValue(`screws[${index}]`, !isScrew(index))
  /** What is selected on the photo: a piece, or one of its cut-outs by its key. */
  const [selected, setSelected] = useState<{
    readonly piece: number
    readonly cut: string | null
  } | null>(null)
  const keysOf = (index: number, cut: string) =>
    cutoutKeys(cut, [...shown[index].cutouts, ...pieces[index].cutouts])
  const drawCut = (index: number, key: string, frame: PhotoFrame) =>
    form.setFieldValue(`pieces[${index}]`, (choice) => ({
      ...choice,
      // What was drawn stands for all of it: no other part comes back when a piece moves.
      filled: [
        ...new Set([
          ...choice.filled,
          ...keysOf(index, key).filter((part) => part !== key),
        ]),
      ],
      cuts: [
        ...choice.cuts.filter(({ key: other }) => other !== key),
        { key, frame },
      ],
    }))
  const shape = (index: number, cut: string | null, frame: PhotoFrame) => {
    const before = frameOf(shown[index])
    if (cut !== null) {
      // One pulled off its piece would be lost: it stays at its edge.
      if (isWithin(before, frame)) drawCut(index, cut, frame)
      return
    }
    // A side pulled gives its size again, whatever was typed; a move changes none.
    const isPulled = (axis: 0 | 1) =>
      Math.abs(
        frame.max[axis] - frame.min[axis] - before.max[axis] + before.min[axis]
      ) > 0.01
    const [wider, deeper] = [isPulled(0), isPulled(1)]
    form.setFieldValue(`pieces[${index}]`, (choice) => ({
      ...choice,
      frame,
      width: wider ? null : choice.width,
      depth: deeper ? null : choice.depth,
    }))
  }
  const fill = (index: number, cut: string) =>
    form.setFieldValue(`pieces[${index}]`, (choice) => ({
      ...choice,
      filled: [...new Set([...choice.filled, ...keysOf(index, cut)])],
    }))
  const unfill = (index: number, cut: string) => {
    const keys = keysOf(index, cut)
    form.setFieldValue(`pieces[${index}]`, (choice) => ({
      ...choice,
      filled: choice.filled.filter((key) => !keys.includes(key)),
    }))
  }
  const removePiece = (index: number) => {
    setSelected(null)
    form.setFieldValue(`pieces[${index}]`, (choice) => ({
      ...choice,
      removed: true,
    }))
  }
  const addPiece = () => {
    setSelected({ piece: choices.length, cut: null })
    form.pushFieldValue("pieces", {
      taken: true,
      removed: false,
      frame: middleFrame(found.plane.area, ADDED_SHARE),
      cuts: [],
      onto: NEW_PLATE,
      material: null,
      width: null,
      depth: null,
      thickness: NaN,
      filled: [],
    })
  }
  const addCut = (index: number) => {
    const taken = new Set([
      ...choices[index].filled,
      ...choices[index].cuts.map(({ key }) => key),
    ])
    let number = 0
    while (taken.has(`drawn-${number}`)) number++
    const key = `drawn-${number}`
    drawCut(index, key, middleFrame(frameOf(shown[index]), ADDED_SHARE))
    setSelected({ piece: index, cut: key })
  }
  const lens = found.camera.position[2]
  const takenCount = choices.filter((_, index) => isTaken(index)).length
  const isNew = (index: number) => isTaken(index) && !targetOf(index)
  const unsized = choices.flatMap((_, index) => {
    const { width, depth } = sizeOf(index)
    return !isNew(index) || (width > 0 && depth > 0) ? [] : [numberOf(index)]
  })
  const unmeasured = choices.flatMap(({ thickness }, index) => {
    if (!isNew(index)) return []
    return thickness > 0 && support + thickness < lens ? [] : [numberOf(index)]
  })
  const unnamed = choices.flatMap(({ material }, index) =>
    isNew(index) && material === null ? [numberOf(index)] : []
  )
  const ready =
    takenCount > 0 && !unnamed.length && !unsized.length && !unmeasured.length
  const hint = (() => {
    if (!takenCount) return t("bedPieces.takeOne")
    if (unnamed.length)
      return t("bedPieces.giveMaterial", {
        count: unnamed.length,
        pieces: unnamed.join(", "),
      })
    if (unsized.length)
      return t("bedPieces.giveSize", {
        count: unsized.length,
        pieces: unsized.join(", "),
      })
    if (unmeasured.length)
      return t("bedPieces.giveThickness", {
        count: unmeasured.length,
        pieces: unmeasured.join(", "),
      })
    return null
  })()

  /** The names of a piece's cut-outs, by key: those the photo is drawn with come first. */
  const cutNames = (index: number) => {
    const keys = [...shown[index].cutouts, ...pieces[index].cutouts].map(
      ({ key }) => key
    )
    return new Map(
      [...new Set(keys)].map((key, at) => [
        key,
        `${numberOf(index)}${letter(at).toLowerCase()}`,
      ])
    )
  }
  const size = (width: number, depth: number) =>
    `${formatMillimetres(width)} × ${formatMillimetres(depth)}`
  const placeText = (index: number) => {
    const current = pieces[index]
    const target = targetOf(index)
    const stock = target?.plate.setup.stock ?? sizeOf(index)
    const width = stock.width > 0 ? stock.width : current.width
    const depth = stock.depth > 0 ? stock.depth : current.depth
    // Finer than a tenth would not be the photo's.
    const [x, y] = (
      target?.place ?? [
        current.corner[0] + (current.width - width) / 2,
        current.corner[1] + (current.depth - depth) / 2,
      ]
    ).map((value) => Math.round(value * 10) / 10)
    return t("bedPieces.place", {
      size: size(width, depth),
      x: formatMillimetres(x),
      y: formatMillimetres(y),
    })
  }
  const photoSize = (index: number) => {
    const { width, depth } = pieces[index]
    return size(width, depth)
  }
  const remarks = (index: number) => [
    ...(shown[index].doubtful ? [t("bedPieces.doubtful")] : []),
    ...(shown[index].square ? [] : [t("bedPieces.askew")]),
    ...(pieces[index].cropped ? [t("bedPieces.cropped")] : []),
    ...(already(index) ? [t("bedPieces.already")] : []),
  ]
  /** Brings a control of the list into view, ready to use. */
  const focus = (control: string) => document.getElementById(control)?.focus()
  const pieceId = (index: number) => `${id}-piece-${index}`
  const clampId = (index: number) => `${id}-clamp-${index}`
  const screwId = (index: number) => `${id}-screw-${index}`
  const screwNote = (hole: BedHole) => {
    const { head, hidden } = hole
    if (!clear.has(hole)) return t("bedPieces.screwCovered")
    if (head) return t("bedPieces.screwSeen")
    return hidden ? t("bedPieces.screwHidden") : t("bedPieces.screwAdded")
  }
  /** Screws are lettered after the clamps. */
  const screwLetter = (at: number) => letterOf(clamps.length + at)

  return (
    <AppDialog
      title={t("bedPieces.title")}
      description={t("bedPieces.description")}
      width="photo"
      onClose={onClose}
      footer={
        <>
          {hint && (
            <FieldDescription id={`${id}-hint`} className="mr-auto self-center">
              {hint}
            </FieldDescription>
          )}
          <Button
            type="submit"
            form={`${id}-form`}
            disabled={!ready}
            aria-describedby={hint ? `${id}-hint` : undefined}
          >
            {t("bedPieces.apply", { count: takenCount })}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[min(65%,calc(92vh-15rem))_minmax(0,1fr)] gap-6">
        <div className="sticky top-0 self-start">
          <AnnotatedPhoto
            plane={found.plane}
            pieces={shown.flatMap((piece, index) => {
              if (choices[index].removed) return []
              return [
                {
                  item: piece,
                  name: String(numberOf(index)),
                  taken: choices[index].taken,
                  edit: {
                    selected:
                      selected?.piece === index ? selected.cut : undefined,
                    color: MATERIAL_OPTIONS.find(
                      ({ value }) => value === choices[index].material
                    )?.color,
                    onSelect: (cut) => setSelected({ piece: index, cut }),
                    onShape: (cut, frame) => shape(index, cut, frame),
                    onRemove: (cut) => {
                      if (cut === null) removePiece(index)
                      else fill(index, cut)
                    },
                  },
                  cutouts: targetOf(index)
                    ? new Map()
                    : new Map(
                        [...cutNames(index)].filter(
                          ([key]) => !choices[index].filled.includes(key)
                        )
                      ),
                  onPick: () =>
                    focus(
                      choices[index].taken && !targetOf(index)
                        ? `${pieceId(index)}-thickness`
                        : pieceId(index)
                    ),
                },
              ]
            })}
            clamps={clamps.map((clamp, index) => ({
              item: clamp,
              name: letter(index),
              taken: clampChoices[index].taken,
              onPick: () => focus(clampId(index)),
            }))}
            obstacles={screws.map(({ hole, index }, at) => ({
              item: headArea(hole.at),
              name: screwLetter(at),
              taken: isScrew(index),
              wide: false,
              onPick: () => toggleScrew(index),
            }))}
            holes={bare.map(({ hole, index }) => ({
              at: hole.at,
              onPick: () => toggleScrew(index),
            }))}
          />
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={addPiece}
          >
            {t("bedPieces.addPiece")}
          </Button>
        </div>
        <form
          id={`${id}-form`}
          className="flex min-w-0 flex-col gap-6"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (ready) void form.handleSubmit()
          }}
        >
          {!choices.length && (
            <FieldDescription>{t("bedPieces.none")}</FieldDescription>
          )}
          {pieces.map((piece, index) =>
            choices[index].removed ? null : (
              <form.Field key={index} name={`pieces[${index}]`}>
                {(field) => {
                  const choice = field.state.value
                  const change = (patch: Partial<PieceChoice>) =>
                    field.handleChange({ ...choice, ...patch })
                  const key = pieceId(index)
                  const names = cutNames(index)
                  const options = [
                    { value: NEW_PLATE, label: t("bedPieces.newPlate") },
                    ...(candidates.at(index) ?? []).map(
                      ({ plate: target }) => ({
                        value: target.id,
                        label: t("bedPieces.moveStock", {
                          plate: plateLabel(target, plates.indexOf(target)),
                        }),
                      })
                    ),
                  ]
                  return (
                    <FieldGroup className="gap-3">
                      <Field
                        orientation="horizontal"
                        data-disabled={!piece.square}
                      >
                        <Checkbox
                          id={key}
                          checked={choice.taken}
                          disabled={!piece.square && !choice.taken}
                          onCheckedChange={(checked) =>
                            change({ taken: checked })
                          }
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={key}>
                            {t("bedPieces.piece", { number: numberOf(index) })}
                          </FieldLabel>
                          <FieldDescription>
                            <span className="font-numeric">
                              {placeText(index)}
                            </span>
                          </FieldDescription>
                          <FieldDescription>
                            <span className="font-numeric">
                              {t("bedPieces.photoSize", {
                                size: photoSize(index),
                              })}
                            </span>
                          </FieldDescription>
                          {remarks(index).map((remark) => (
                            <FieldDescription key={remark}>
                              {remark}
                            </FieldDescription>
                          ))}
                        </FieldContent>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={t("bedPieces.removePiece", {
                            number: numberOf(index),
                          })}
                          onClick={() => removePiece(index)}
                        >
                          {t("bedPieces.remove")}
                        </Button>
                      </Field>
                      {choice.taken && (
                        <div className="flex flex-col gap-3 pl-6">
                          {options.length > 1 && (
                            <Field>
                              <FieldLabel htmlFor={`${key}-onto`}>
                                {t("bedPieces.use")}
                              </FieldLabel>
                              <Select
                                items={options.map(({ value, label }) => ({
                                  value,
                                  label: shownText(label),
                                }))}
                                value={choice.onto}
                                onValueChange={(onto) => {
                                  if (onto !== null) change({ onto })
                                }}
                              >
                                <SelectTrigger
                                  id={`${key}-onto`}
                                  className="w-full min-w-0"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {options.map(({ value, label }) => (
                                      <SelectItem key={value} value={value}>
                                        {shownText(label)}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </Field>
                          )}
                          {!targetOf(index) && (
                            <>
                              <Field>
                                <FieldLabel htmlFor={`${key}-material`}>
                                  {t("bedPieces.material")}
                                </FieldLabel>
                                <Select
                                  items={MATERIAL_OPTIONS.map(
                                    ({ value, label }) => ({
                                      value,
                                      label: shownText(label),
                                    })
                                  )}
                                  value={choice.material}
                                  onValueChange={(material) => {
                                    if (material !== null) change({ material })
                                  }}
                                >
                                  <SelectTrigger
                                    id={`${key}-material`}
                                    className="w-full min-w-0"
                                  >
                                    <SelectValue
                                      placeholder={t(
                                        "bedPieces.chooseMaterial"
                                      )}
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      {MATERIAL_OPTIONS.map(
                                        ({ value, label, color }) => (
                                          <SelectItem key={value} value={value}>
                                            <span className="flex items-center gap-2">
                                              <StockSwatch
                                                color={color}
                                                className="size-4 rounded-sm"
                                              />
                                              {shownText(label)}
                                            </span>
                                          </SelectItem>
                                        )
                                      )}
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </Field>
                              {(
                                [
                                  [
                                    "width",
                                    t("bedPieces.width"),
                                    sizeOf(index).width,
                                  ],
                                  [
                                    "depth",
                                    t("bedPieces.depth"),
                                    sizeOf(index).depth,
                                  ],
                                  [
                                    "thickness",
                                    t("bedPieces.thickness"),
                                    choice.thickness,
                                  ],
                                ] as const
                              ).map(([dimension, label, value]) => (
                                <Field key={dimension}>
                                  <FieldLabel htmlFor={`${key}-${dimension}`}>
                                    {label}
                                  </FieldLabel>
                                  <Input
                                    id={`${key}-${dimension}`}
                                    type="number"
                                    step="any"
                                    min={0}
                                    className="font-numeric"
                                    value={Number.isNaN(value) ? "" : value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) =>
                                      change({
                                        [dimension]:
                                          event.currentTarget.valueAsNumber,
                                      })
                                    }
                                  />
                                </Field>
                              ))}
                              {piece.cutouts.map(
                                ({ key: cut, cutout, doubtful }) => (
                                  <Field key={cut} orientation="horizontal">
                                    <Checkbox
                                      id={`${key}-${cut}`}
                                      checked={!choice.filled.includes(cut)}
                                      onCheckedChange={(checked) =>
                                        checked === true
                                          ? unfill(index, cut)
                                          : fill(index, cut)
                                      }
                                    />
                                    <FieldContent>
                                      <FieldLabel htmlFor={`${key}-${cut}`}>
                                        {t("bedPieces.cutout", {
                                          name: names.get(cut),
                                          size: size(
                                            cutout.width,
                                            cutout.depth
                                          ),
                                        })}
                                      </FieldLabel>
                                      {doubtful && (
                                        <FieldDescription>
                                          {t("bedPieces.doubtfulCutout")}
                                        </FieldDescription>
                                      )}
                                    </FieldContent>
                                  </Field>
                                )
                              )}
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="self-start"
                                onClick={() => addCut(index)}
                              >
                                {t("bedPieces.addCutout")}
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                    </FieldGroup>
                  )
                }}
              </form.Field>
            )
          )}
          {clamps.length > 0 && (
            <FieldSet>
              <FieldLegend>{t("bedPieces.clamps")}</FieldLegend>
              {clamps.map(({ fixture }, index) => (
                <form.Field key={index} name={`clamps[${index}]`}>
                  {(field) => {
                    const { taken, turned } = field.state.value
                    const { definition, position, rotation } = turned
                      ? endForEnd(fixture)
                      : fixture
                    return (
                      <Field orientation="horizontal">
                        <Checkbox
                          id={clampId(index)}
                          checked={taken}
                          onCheckedChange={(checked) =>
                            field.handleChange({ taken: checked, turned })
                          }
                        />
                        <FieldContent>
                          <FieldLabel htmlFor={clampId(index)}>
                            {t("bedPieces.clamp", {
                              letter: letter(index),
                              name: definition.name,
                            })}
                          </FieldLabel>
                          <FieldDescription>
                            <span className="font-numeric">
                              {t("bedPieces.clampPlace", {
                                x: formatMillimetres(position[0]),
                                y: formatMillimetres(position[1]),
                                angle: rotation[2],
                              })}
                            </span>
                          </FieldDescription>
                        </FieldContent>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!taken}
                          aria-label={t("bedPieces.turnClamp", {
                            letter: letter(index),
                          })}
                          onClick={() =>
                            field.handleChange({ taken, turned: !turned })
                          }
                        >
                          {t("bedPieces.turn")}
                        </Button>
                      </Field>
                    )
                  }}
                </form.Field>
              ))}
            </FieldSet>
          )}
          {screws.length > 0 && (
            <FieldSet>
              <FieldLegend>{t("bedPieces.screws")}</FieldLegend>
              {screws.map(({ hole, index }, at) => (
                <form.Field key={index} name={`screws[${index}]`}>
                  {(field) => (
                    <Field orientation="horizontal">
                      <Checkbox
                        id={screwId(index)}
                        checked={isScrew(index)}
                        onCheckedChange={(checked) =>
                          field.handleChange(checked)
                        }
                      />
                      <FieldContent>
                        <FieldLabel htmlFor={screwId(index)}>
                          {t("bedPieces.screw", { letter: screwLetter(at) })}
                        </FieldLabel>
                        <FieldDescription>
                          <span className="font-numeric">
                            {t("bedPieces.screwPlace", {
                              x: formatMillimetres(hole.at[0]),
                              y: formatMillimetres(hole.at[1]),
                            })}
                          </span>
                        </FieldDescription>
                        <FieldDescription>{screwNote(hole)}</FieldDescription>
                      </FieldContent>
                    </Field>
                  )}
                </form.Field>
              ))}
            </FieldSet>
          )}
        </form>
      </div>
    </AppDialog>
  )
}

/**
 * Brings the pieces of stock the bed's photo shows to the project, checked on the photo: each
 * becomes a plate of its own, once its material and dimensions are confirmed, or is the stock of a
 * plate of that size, which moves there; the clamps become fixtures (`photoCommands`). New plates go on the
 * selected plate's bed. Nothing moves on the machine; Probing is offered next.
 */
export function BedPiecesDialog({ onClose }: { onClose: () => void }) {
  const plate = useSelectedPlate()
  const { found } = useBedPicture()
  if (!plate || !found) return null
  return <PieceChoices plate={plate} found={found} onClose={onClose} />
}

/** Opens the dialog on each photo taken while the caller is shown. */
export function useOfferBedPieces() {
  const { found } = useBedPicture()
  const reason = useBedPiecesReason()
  const offered = useRef(found)
  useEffect(() => {
    if (offered.current === found) return
    offered.current = found
    // With no piece found, it is for the user to open it and draw them.
    if (found?.openings.length && reason === null && currentDialog() === null)
      openDialog({ kind: "bed-pieces" })
  }, [found, reason])
}

/** Why no piece can be taken from a photo for the selected plate's bed; null when one can. */
export function useBedPiecesReason(): string | null {
  const { t } = useTranslation("prepare")
  const plate = useSelectedPlate()
  const { found } = useBedPicture()
  if (!found) return t("bedPhoto.placeNoPhoto")
  if (!plate) return t("bedPieces.noPlate")
  if (plate.setup.deviceId !== found.deviceId) return t("bedPhoto.otherDevice")
  return null
}
