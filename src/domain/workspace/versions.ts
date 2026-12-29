import { z } from "zod"
import { PlateSchema } from "../plate/plate"
import type { Plate } from "../plate/plate"
import {
  EntityIdSchema,
  TextSchema,
  fail,
  newId,
  normalizeText,
  ok,
} from "../primitives"
import type { Result } from "../primitives"
import { stableJson } from "../pcb/operation-data"
import { setupOnProject } from "./project-profile"
import type { ProjectProfile } from "./project-profile"
import type { WorkspaceState } from "./workspace"

/** The most saved versions a project holds. */
export const PROJECT_VERSION_LIMIT = 50

/** The most plates in one saved version, as in the current workspace. */
const VERSION_PLATE_LIMIT = 100

/**
 * A saved snapshot of the plates. The other workspace data stays outside the version: libraries,
 * height maps and the project device are shared by all of its versions.
 */
export const ProjectVersionSchema = z.strictObject({
  id: EntityIdSchema,
  name: TextSchema,
  /** Milliseconds since the epoch, like the other creation timestamps in the workspace. */
  createdAt: z.number().nonnegative(),
  parentId: EntityIdSchema.nullable(),
  plates: z.array(PlateSchema).max(VERSION_PLATE_LIMIT),
})
export type ProjectVersion = Omit<
  z.infer<typeof ProjectVersionSchema>,
  "plates"
> & { readonly plates: readonly Plate[] }

export type KeepVersionCommand = {
  readonly type: "version.keep"
  /** The new name; an empty or absent name gets the next version number. */
  readonly name?: string
  /** The branch to start from; the current version is the default. */
  readonly parentId?: string | null
  /** Optional identity and timestamp, useful when restoring a saved version. */
  readonly id?: string
  readonly createdAt?: number
}

export type ReturnVersionCommand = {
  readonly type: "version.return"
  readonly versionId: string
}

export type RenameVersionCommand = {
  readonly type: "version.rename"
  readonly versionId: string
  readonly name: string
}

export type RemoveVersionCommand = {
  readonly type: "version.remove"
  readonly versionId: string
}

export type VersionCommand =
  | KeepVersionCommand
  | ReturnVersionCommand
  | RenameVersionCommand
  | RemoveVersionCommand

/** The versions a workspace holds, including workspaces from before versions were saved. */
export const versionsOf = (
  state: Pick<WorkspaceState, "versions">
): readonly ProjectVersion[] => state.versions ?? []

/** The version the workspace is currently on, if it still exists. */
export function currentVersionOf(
  state: Pick<WorkspaceState, "versions" | "currentVersionId">
): ProjectVersion | undefined {
  const id = state.currentVersionId
  return id === undefined || id === null
    ? undefined
    : versionsOf(state).find((version) => version.id === id)
}

function defaultName(versions: readonly ProjectVersion[]): string {
  return `Version ${versions.length + 1}`
}

function validNewVersion(
  versions: readonly ProjectVersion[],
  version: ProjectVersion
): Result<null> {
  if (versions.some((held) => held.id === version.id))
    return fail("The workspace already holds this version.")
  const parsed = ProjectVersionSchema.safeParse(version)
  return parsed.success ? ok(null) : fail("The version is invalid.")
}

function makeVersion(
  state: WorkspaceState,
  versions: readonly ProjectVersion[],
  parentId: string | null,
  name?: string,
  id?: string,
  createdAt?: number
): Result<ProjectVersion> {
  if (versions.length >= PROJECT_VERSION_LIMIT)
    return fail(`A project holds at most ${PROJECT_VERSION_LIMIT} versions.`)
  if (parentId !== null && !versions.some((version) => version.id === parentId))
    return fail("The parent version no longer exists.")
  const version: ProjectVersion = {
    id: id ?? newId(),
    name: normalizeText(name ?? "") || defaultName(versions),
    createdAt: createdAt ?? Date.now(),
    parentId,
    plates: state.plates,
  }
  const valid = validNewVersion(versions, version)
  return valid.ok ? ok(version) : valid
}

/**
 * Saves the current plates as a new version and makes it current. The plates themselves are not
 * changed; their immutable objects are shared with the snapshot.
 */
export function keepVersion(
  state: WorkspaceState,
  command: KeepVersionCommand
): Result<WorkspaceState> {
  const versions = versionsOf(state)
  const parentId =
    command.parentId === undefined
      ? (state.currentVersionId ?? null)
      : command.parentId
  const version = makeVersion(
    state,
    versions,
    parentId,
    command.name,
    command.id,
    command.createdAt
  )
  if (!version.ok) return version
  return ok({
    ...state,
    versions: [...versions, version.value],
    currentVersionId: version.value.id,
  })
}

/** What a plate holds, whatever the order of its fields; no rack or bed setup is null or absent. */
function plateContent(plate: Plate): string {
  const { setup } = plate
  return stableJson({
    ...plate,
    setup: {
      ...setup,
      toolRack: setup.toolRack ?? null,
      bedSetupId: setup.bedSetupId ?? null,
    },
  })
}

/** Whether two plate arrays hold the same work, including copies made by a file read. */
function samePlates(left: readonly Plate[], right: readonly Plate[]): boolean {
  if (left === right) return true
  if (left.length !== right.length) return false
  return left.every(
    (plate, index) =>
      plate === right[index] ||
      plateContent(plate) === plateContent(right[index])
  )
}

/**
 * A version's plates on the project's device as it is now: its anchors and rack are the
 * machine's, not the version's, so what is kept relative to an anchor follows it. Plates already
 * on them keep their identity.
 */
function platesOnProject(
  plates: readonly Plate[],
  profile: ProjectProfile
): readonly Plate[] {
  const next = plates.map((plate) => {
    const setup = setupOnProject(plate.setup, profile, true)
    return setup === plate.setup ? plate : { ...plate, setup }
  })
  return next.every((plate, index) => plate === plates[index]) ? plates : next
}

function selectedPlate(
  current: string | null | undefined,
  plates: readonly Plate[]
): string | null {
  if (
    current !== undefined &&
    current !== null &&
    plates.some((plate) => plate.id === current)
  )
    return current
  return plates[0]?.id ?? null
}

/**
 * Returns to a saved version. If the current plates differ from the current version, they are
 * first kept as another version, so returning never throws divergent work away. Only plates and
 * the version pointer change: libraries, height maps and the device stay as they are, and the
 * plates follow the device's present anchors (`platesOnProject`).
 */
export function returnVersion(
  state: WorkspaceState,
  command: ReturnVersionCommand
): Result<WorkspaceState> {
  const versions = versionsOf(state)
  const target = versions.find((version) => version.id === command.versionId)
  if (!target) return fail("The version no longer exists.")
  const current = currentVersionOf(state)
  const { profile } = state.project
  // Anchors read since the version was kept are no work of the user's. The plates on screen are
  // compared as they are: whatever the device would change of them is kept rather than lost.
  const divergent = !samePlates(
    state.plates,
    platesOnProject((current ?? target).plates, profile)
  )
  let nextVersions = versions
  if (divergent) {
    const saved = makeVersion(state, versions, current?.id ?? null)
    if (!saved.ok) return saved
    nextVersions = [...versions, saved.value]
  }
  const plates = platesOnProject(target.plates, profile)
  return ok({
    ...state,
    plates,
    selectedPlateId: selectedPlate(state.selectedPlateId, plates),
    versions: nextVersions,
    currentVersionId: target.id,
  })
}

/** Renames one version without changing any plate. */
export function renameVersion(
  state: WorkspaceState,
  command: RenameVersionCommand
): Result<WorkspaceState> {
  const name = normalizeText(command.name)
  if (!name) return fail("Enter a name.")
  const versions = versionsOf(state)
  if (!versions.some((version) => version.id === command.versionId))
    return fail("The version no longer exists.")
  return ok({
    ...state,
    versions: versions.map((version) =>
      version.id === command.versionId ? { ...version, name } : version
    ),
  })
}

/**
 * Removes one version. Its children become children of the removed version's parent, preserving
 * the branches. Removing the current version leaves the work coming from its parent, or from no
 * version when it had none; the plates on screen are not changed.
 */
export function removeVersion(
  state: WorkspaceState,
  command: RemoveVersionCommand
): Result<WorkspaceState> {
  const versions = versionsOf(state)
  const removed = versions.find((version) => version.id === command.versionId)
  if (!removed) return fail("The version no longer exists.")
  const remaining = versions
    .filter((version) => version.id !== command.versionId)
    .map((version) =>
      version.parentId === command.versionId
        ? { ...version, parentId: removed.parentId }
        : version
    )
  const held = state.currentVersionId ?? null
  const currentVersionId = held === removed.id ? removed.parentId : held
  return ok({ ...state, versions: remaining, currentVersionId })
}
