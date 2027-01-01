import { z } from "zod"
import { HeightMapSchema } from "@/machine/contract"
import { MODEL_LIMITS, ModelRecordSchema } from "@/domain/models/model"
import type { ModelId } from "@/domain/models/model"
import { PlateSchema } from "@/domain/plate/plate"
import { EntityIdSchema, TextSchema } from "@/domain/primitives"
import { RuleSettingsSchema } from "@/domain/rules/settings"
import type { WorkspaceState } from "@/domain/workspace/workspace"
import {
  PROJECT_VERSION_LIMIT,
  ProjectVersionSchema,
} from "@/domain/workspace/versions"
import type { ProjectVersion } from "@/domain/workspace/versions"
import {
  ProjectProfileSchema,
  projectProfileOf,
} from "@/domain/workspace/project-profile"
import type { ProjectProfile } from "@/domain/workspace/project-profile"
import { libraryModelId } from "@/domain/fixtures/definitions"
import { validateGlb } from "@/formats/models/glb"
import { TOOL_MODEL_BYTES, isTool } from "@/domain/tools/tool"
import type { Tool } from "@/domain/tools/tool"
import { StockSchema } from "@/domain/stock/stock"
import { fromBase64 } from "../base64-json"
import { upgradeTool } from "../tool-library/upgrade"
import { ProjectBedPhotoSchema } from "./bed-photo"
import type { ProjectBedPhoto } from "./bed-photo"
import { keepRecord, recordOf, MeasureRecordSchema } from "./measure-record"
import type { MeasureRecord } from "./measure-record"
import { PROJECT_LIMITS } from "./step-nc"

/**
 * Version 7: PCB is built in, with rule settings and no plugin references.
 * Version 8: probing is one kind of operation: a strategy doing a task with a probe tool.
 * Version 9: bed coordinates are from Anchor 1, with Z 0 on the MDF bed's top.
 * Version 10: a probing operation's strategy is what it does, not who writes its NC.
 * Version 11: an operation can be suppressed, which an earlier version would run.
 * Version 12: stock can have through-cutouts.
 * Version 13: the bed's photo is saved with the project.
 * Version 14: saved project versions and the current version are kept with the plates.
 * Version 15: a contour operation stores its machining parameters, not its NC.
 * Version 16: optional bed readings and interruption point.
 * Version 17: a part operation cuts a model's shape out of the stock.
 */
export const PROJECT_SCHEMA_VERSION = 15
// Keep files without readings readable by apps that only support the base format.
export const MEASURED_PROJECT_SCHEMA_VERSION = 16
// An app that only knows format 16 would leave a part out without a word: it must refuse it.
export const PART_PROJECT_SCHEMA_VERSION = 17

/** Whether the plates, or those of a saved version, hold a part cut from a model. */
const holdsPart = ({
  plates,
  versions,
}: Pick<WorkspaceState, "plates" | "versions">) =>
  [...plates, ...(versions ?? []).flatMap((version) => version.plates)].some(
    ({ operations }) => operations.some(({ source }) => source.kind === "part")
  )

/** The workspace fields a project stores exactly as the workspace holds them. */
type WorkspaceData = Pick<
  WorkspaceState,
  | "plates"
  | "selectedPlateId"
  | "tools"
  | "stocks"
  | "defaultToolId"
  | "defaultStockId"
  | "heightMaps"
  | "ruleSettings"
  | "versions"
  | "currentVersionId"
>

/** A model the project's fixtures use: its record and display mesh (base64), never its uploaded file. */
export const ProjectModelSchema = z.strictObject({
  record: ModelRecordSchema.refine(
    (record) => record.source === null,
    "A project model carries no uploaded file."
  ),
  mesh: z
    .string()
    .max(4 * Math.ceil(MODEL_LIMITS.meshBytes / 3))
    .regex(/^[A-Za-z\d+/]*={0,2}$/, "Invalid model data."),
})
export type ProjectModel = z.infer<typeof ProjectModelSchema>

/**
 * A saved project: the workspace's plates, libraries and selections, and the models its fixtures use.
 */
export type ProjectDocument = WorkspaceData & {
  readonly schemaVersion:
    | typeof PROJECT_SCHEMA_VERSION
    | typeof MEASURED_PROJECT_SCHEMA_VERSION
    | typeof PART_PROJECT_SCHEMA_VERSION
  readonly name: WorkspaceState["project"]["name"]
  readonly models: readonly ProjectModel[]
  /** Absent in earlier projects, whose first plate identifies their device. */
  readonly profile?: ProjectProfile
  readonly measure?: MeasureRecord
  /** The bed's photo; absent when none was taken. */
  readonly bedPhoto?: ProjectBedPhoto
}

/**
 * The Models library models the current plates' and saved versions' fixtures use, each once.
 * The optional versions argument keeps the existing plate-only callers source-compatible.
 */
export function projectModelIds(
  plates: WorkspaceState["plates"],
  versions: readonly ProjectVersion[] = []
): ModelId[] {
  const allPlates = versions.length
    ? [...plates, ...versions.flatMap((version) => version.plates)]
    : plates
  return [
    ...new Set(
      allPlates.flatMap((plate) =>
        plate.setup.fixtures.flatMap(
          (fixture) => libraryModelId(fixture.definition) ?? []
        )
      )
    ),
  ]
}

/**
 * Whether a tool's 3D model, when it is a chosen GLB rather than a bundled path, is one valid,
 * self-contained model within its size limit; checked the same way the tool library's import
 * checks one.
 */
function hasValidModel(tool: Tool): boolean {
  if (!tool.model?.startsWith("data:")) return true
  try {
    validateGlb(
      fromBase64(tool.model.slice(tool.model.indexOf(",") + 1)),
      TOOL_MODEL_BYTES
    )
    return true
  } catch {
    return false
  }
}

/** Tools saved by earlier versions (version 2 to 4 records) are brought up to date. */
const ToolSchema = z.preprocess(
  upgradeTool,
  z
    .custom<Tool>(isTool, "Invalid tool.")
    .refine(hasValidModel, "Its 3D model is unreadable.")
)
/** Library ids are whatever non-empty text their libraries accept. */
const LibraryIdSchema = z.string().min(1)

type Issue = { readonly message: string; readonly path: PropertyKey[] }

const issue = (message: string, ...path: PropertyKey[]): Issue => ({
  message,
  path,
})

function duplicates(
  ids: readonly string[],
  path: string,
  label: string
): Issue[] {
  const seen = new Set<string>()
  const issues: Issue[] = []
  for (const id of ids) {
    if (seen.has(id))
      issues.push(issue(`${label} "${id}" appears more than once.`, path))
    seen.add(id)
  }
  return issues
}

function dangling(
  id: string | null,
  ids: readonly string[],
  path: string,
  label: string
): Issue[] {
  if (id === null || ids.includes(id)) return []
  return [issue(`The ${label} is not in the project.`, path)]
}

/** Version ids, parents and the current pointer form one valid tree. */
function versionConsistencyIssues(document: ProjectDocument): Issue[] {
  const versions = document.versions ?? []
  const ids = versions.map((version) => version.id)
  const issues = duplicates(ids, "versions", "Version")
  versions.forEach((version, index) => {
    if (version.parentId !== null && !ids.includes(version.parentId))
      issues.push(
        issue(
          `The parent version "${version.parentId}" is not in the project.`,
          "versions",
          index,
          "parentId"
        )
      )
    const seen = new Set<string>([version.id])
    let parentId = version.parentId
    while (parentId !== null) {
      if (seen.has(parentId)) {
        issues.push(
          issue(
            "A version cannot be its own ancestor.",
            "versions",
            index,
            "parentId"
          )
        )
        break
      }
      seen.add(parentId)
      parentId = versions.find((held) => held.id === parentId)?.parentId ?? null
    }
    version.plates.forEach((plate, plateIndex) => {
      if (
        version.plates.slice(0, plateIndex).some((held) => held.id === plate.id)
      )
        issues.push(
          issue(
            `Plate id "${plate.id}" appears more than once in this version.`,
            "versions",
            index,
            "plates",
            plateIndex,
            "id"
          )
        )
    })
  })
  issues.push(
    ...dangling(
      document.currentVersionId ?? null,
      ids,
      "currentVersionId",
      "current version"
    )
  )
  return issues
}

/** Ids are unique, selections exist, height maps sit under their device, and models are used. */
function consistencyIssues(document: ProjectDocument): Issue[] {
  const plateIds = document.plates.map((plate) => plate.id)
  const toolIds = document.tools.map((tool) => tool.id)
  const stockIds = document.stocks.map((stock) => stock.id)
  const usedModels = new Set(
    projectModelIds(document.plates, document.versions ?? [])
  )
  return [
    ...versionConsistencyIssues(document),
    ...duplicates(plateIds, "plates", "Plate"),
    ...dangling(
      document.selectedPlateId,
      plateIds,
      "selectedPlateId",
      "selected plate"
    ),
    ...duplicates(toolIds, "tools", "Tool"),
    ...dangling(
      document.defaultToolId,
      toolIds,
      "defaultToolId",
      "default tool"
    ),
    ...duplicates(stockIds, "stocks", "Stock"),
    ...dangling(
      document.defaultStockId,
      stockIds,
      "defaultStockId",
      "default stock"
    ),
    ...Object.entries(document.heightMaps)
      .filter(([id, map]) => map.deviceId !== id)
      .map(([id]) =>
        issue("A height map is filed under another device.", "heightMaps", id)
      ),
    ...duplicates(
      document.models.map((model) => model.record.id),
      "models",
      "Model"
    ),
    ...document.models
      .filter((model) => !usedModels.has(model.record.id))
      .map((model) =>
        issue(`No fixture uses the model "${model.record.name}".`, "models")
      ),
  ]
}

/**
 * The project payload. Plates are the domain aggregate itself; the libraries, selections and
 * models must be consistent with each other.
 */
export const ProjectDocumentSchema = z
  .strictObject({
    schemaVersion: z.literal([
      PROJECT_SCHEMA_VERSION,
      MEASURED_PROJECT_SCHEMA_VERSION,
      PART_PROJECT_SCHEMA_VERSION,
    ]),
    name: TextSchema,
    measure: MeasureRecordSchema.optional(),
    profile: ProjectProfileSchema.optional(),
    plates: z.array(PlateSchema).max(PROJECT_LIMITS.plates),
    selectedPlateId: EntityIdSchema.nullable(),
    tools: z.array(ToolSchema).max(PROJECT_LIMITS.tools),
    stocks: z.array(StockSchema).max(PROJECT_LIMITS.stocks),
    defaultToolId: LibraryIdSchema.nullable(),
    defaultStockId: LibraryIdSchema.nullable(),
    /** Historic observations, keyed by the device that measured them. */
    heightMaps: z
      .record(z.string(), HeightMapSchema)
      .refine(
        (maps) => Object.keys(maps).length <= PROJECT_LIMITS.heightMaps,
        `A project holds at most ${PROJECT_LIMITS.heightMaps} height maps.`
      ),
    /** How it reports its rules, and their limits; a project saved without them sets none. */
    ruleSettings: RuleSettingsSchema.default(() => ({})),
    /** Absent in projects saved before format 14. */
    versions: z
      .array(ProjectVersionSchema)
      .max(PROJECT_VERSION_LIMIT)
      .optional(),
    currentVersionId: EntityIdSchema.nullable().optional(),
    models: z.array(ProjectModelSchema).max(PROJECT_LIMITS.models),
    bedPhoto: ProjectBedPhotoSchema.optional(),
  })
  .superRefine((document, context) => {
    if (
      document.measure &&
      document.schemaVersion < MEASURED_PROJECT_SCHEMA_VERSION
    )
      context.addIssue({
        code: "custom",
        path: ["schemaVersion"],
        message: "Bed readings require project format 16.",
      })
    if (
      document.schemaVersion < PART_PROJECT_SCHEMA_VERSION &&
      holdsPart(document)
    )
      context.addIssue({
        code: "custom",
        path: ["schemaVersion"],
        message: "Parts cut from a model require project format 17.",
      })
    for (const found of consistencyIssues(document))
      context.addIssue({ code: "custom", ...found })
  }) satisfies z.ZodType<ProjectDocument>

/** The oldest format that says all the project holds, so that earlier versions open what they can. */
function schemaVersionFor(
  state: Pick<WorkspaceState, "plates" | "versions">,
  measured: boolean
): ProjectDocument["schemaVersion"] {
  if (holdsPart(state)) return PART_PROJECT_SCHEMA_VERSION
  return measured ? MEASURED_PROJECT_SCHEMA_VERSION : PROJECT_SCHEMA_VERSION
}

/**
 * The project a workspace saves; `models` are the library models of `projectModelIds`
 * that the library holds.
 */
export function projectDocument(
  state: WorkspaceState,
  models: readonly ProjectModel[],
  bedPhoto?: ProjectBedPhoto
): ProjectDocument {
  const {
    plates,
    selectedPlateId,
    tools,
    stocks,
    defaultToolId,
    defaultStockId,
    heightMaps,
    ruleSettings,
    versions,
    currentVersionId,
  } = state
  const measure = recordOf(state.project.profile)
  return {
    schemaVersion: schemaVersionFor(state, measure !== undefined),
    name: state.project.name,
    ...(measure && { measure }),
    profile: state.project.profile,
    plates,
    selectedPlateId,
    tools,
    stocks,
    defaultToolId,
    defaultStockId,
    heightMaps,
    ruleSettings,
    versions: versions ?? [],
    currentVersionId: currentVersionId ?? null,
    models,
    ...(bedPhoto && { bedPhoto }),
  }
}

/** The workspace an opened project becomes; `fileName` is the file it was opened from. */
export function projectWorkspace(
  document: ProjectDocument,
  fileName: string
): WorkspaceState {
  const {
    schemaVersion: _schemaVersion,
    name,
    models: _models,
    bedPhoto: _bedPhoto,
    measure,
    profile,
    ...data
  } = document
  const opened = { ...(profile ?? projectProfileOf(data.plates)) }
  if (measure) keepRecord(opened, measure)
  return {
    ...data,
    versions: data.versions ?? [],
    currentVersionId: data.currentVersionId ?? null,
    project: {
      name,
      fileName,
      profile: opened,
    },
  }
}
