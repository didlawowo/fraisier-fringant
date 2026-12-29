import type { WorkspaceState } from "@/domain/workspace/workspace"
import { projectDocument } from "@/formats/project/document"
import { encodeProject } from "@/formats/project/project"
import type { ProjectBedPhoto } from "@/formats/project/bed-photo"
import type { Host } from "@/platform/host"
import { projectModels } from "./project-models"

/**
 * The workspace as the contents of a STEP-NC project file, as Save Project writes it, with
 * how many of its fixtures' models it lacks. The bed's photo is in it only when given: an error
 * report leaves it out.
 */
export async function encodeWorkspace(
  state: WorkspaceState,
  host: Host,
  bedPhoto?: ProjectBedPhoto
) {
  const { models, missing } = await projectModels(
    state.plates,
    host.models,
    state.versions ?? []
  )
  const contents = encodeProject(projectDocument(state, models, bedPhoto))
  return { contents, missing }
}
