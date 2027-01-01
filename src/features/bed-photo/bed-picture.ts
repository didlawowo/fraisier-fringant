import type { discoverBed } from "@/domain/fixtures/bed-discovery"
import { markProjectEdited } from "@/app/workspace/project-session"
import { createAtom, useSelector } from "@tanstack/react-store"
import type { BedPicture } from "@/domain/fixtures/bed-photo"
import type { BedFindings } from "@/domain/fixtures/bed-pieces"

/** What the photos of a picture show lying on the bed, and what found it there. */
export type FoundOnBed = BedFindings & {
  readonly evidence?: {
    discovery?: ReturnType<typeof discoverBed>
    link?: { id: string; token: string; setup: string }
    at: number
    connection: string
  }
  /** The device whose bed was photographed, as plates name theirs (`PlateSetup.deviceId`). */
  readonly deviceId: string | null
  /** The photos on the bed's plane, where the objects' cells are. */
  readonly plane: BedPicture
}

/** When photos under way began, and when the last one was taken. */
export type PhotoTiming = {
  readonly startedAt: number
  readonly photoAt: number
}

/** How many photos are taken of how many, and whether the machine is done and they are read. */
export type Shooting = {
  readonly done: number
  readonly total: number
  readonly assembling?: boolean
}

type BedPictureState = {
  /** The last picture taken; kept until the next one, and saved with the project. */
  readonly picture: BedPicture | null
  /** What that picture's photos show on the bed; null with no picture. */
  readonly found: FoundOnBed | null
  /** Whether the 3D view draws it: a view setting. */
  readonly shown: boolean
  /**
   * Whether the 3D views draw every plate on one bed, in every tab: a view setting. It starts on,
   * and a photo turns it on again, as it shows one real bed.
   */
  readonly oneBed: boolean
  readonly recognition: BedPicture | null
  readonly inspecting: boolean
  /** The photos under way, until their picture is drawn. */
  readonly shooting: Shooting | null
  /** When the photos under way began and when the last was taken, in `Date.now()` ms. */
  readonly timing: PhotoTiming | null
  /** How long the last photos took in all, in ms, while the app is open. */
  readonly lastTook: number | null
  /** The user asked the photos under way to stop. */
  readonly stopRequested: boolean
}

const bedPictureAtom = createAtom<BedPictureState>({
  picture: null,
  found: null,
  shown: true,
  oneBed: true,
  recognition: null,
  inspecting: false,
  shooting: null,
  timing: null,
  lastTook: null,
  stopRequested: false,
})

export const useBedPicture = () => useSelector(bedPictureAtom)

/** The picture the 3D view draws on the bed: the last taken, unless hidden. */
export const shownBedPicture = ({
  picture,
  shown,
  recognition,
  inspecting,
}: BedPictureState) => {
  if (!shown) return null
  return inspecting ? recognition : picture
}

export function setBedPicture(
  picture: BedPicture,
  found: FoundOnBed,
  recognition: BedPicture | null = null
) {
  bedPictureAtom.set((state) => ({
    ...state,
    picture,
    found,
    recognition,
    inspecting: false,
    shown: true,
    oneBed: true,
  }))
  markProjectEdited()
}

/** The bed's picture, read outside a component. */
export const currentBedPicture = () => bedPictureAtom.get().picture

/**
 * A saved project's photo, once it is opened. What was found on it is not saved: the pieces and
 * clamps applied from it are on the plates.
 */
export function restoreBedPicture(picture: BedPicture) {
  bedPictureAtom.set((state) => ({
    ...state,
    picture,
    shown: true,
    oneBed: true,
  }))
}

/**
 * Another project replaces this one: the photo and what it shows were this one's bed. Photos under
 * way stop, so theirs does not reach the new project.
 */
export function clearBedPicture() {
  bedPictureAtom.set((state) => ({
    ...state,
    picture: null,
    found: null,
    recognition: null,
    inspecting: false,
    shown: true,
    oneBed: true,
    stopRequested: state.shooting !== null,
  }))
}

/** Photos begin, progress or end (null); beginning and ending clear a request to stop. */
export function setShooting(shooting: BedPictureState["shooting"]) {
  const now = Date.now()
  bedPictureAtom.set((state) => ({
    ...state,
    shooting,
    timing: shooting && {
      startedAt: shooting.done ? (state.timing?.startedAt ?? now) : now,
      photoAt: now,
    },
    // Photos stopped halfway say nothing of how long they all take.
    lastTook:
      !shooting &&
      state.timing &&
      state.shooting?.done === state.shooting?.total
        ? now - state.timing.startedAt
        : state.lastTook,
    ...(shooting?.done === 0 ? { found: null } : {}),
    stopRequested: shooting?.done ? state.stopRequested : false,
  }))
}

/** Asks the photos under way to stop after the move under way. */
export function requestStop() {
  bedPictureAtom.set((state) => ({ ...state, stopRequested: true }))
}

export const stopRequested = () => bedPictureAtom.get().stopRequested

export function toggleBedPicture() {
  bedPictureAtom.set((state) => ({ ...state, shown: !state.shown }))
}

export function toggleOneBed() {
  bedPictureAtom.set((state) => ({ ...state, oneBed: !state.oneBed }))
}

export function toggleRecognition() {
  bedPictureAtom.set((state) => ({ ...state, inspecting: !state.inspecting }))
}

/** A Run consumes the capture, even when the controller rejects the program. */
export function retireCapture() {
  bedPictureAtom.set((state) =>
    state.found?.evidence
      ? { ...state, found: { ...state.found, evidence: undefined } }
      : state
  )
}
