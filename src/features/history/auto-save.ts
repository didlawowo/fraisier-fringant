import { applyCommand } from "@/domain/workspace/workspace"
import type {
  WorkspaceCommand,
  WorkspaceState,
} from "@/domain/workspace/workspace"
import { PROJECT_VERSION_LIMIT, versionsOf } from "@/domain/workspace/versions"
import type { Result } from "@/domain/primitives"

/** The part of the workspace store needed to apply an edit and its automatic version. */
export type AutoSaveWorkspace = {
  readonly state: WorkspaceState
  dispatch: (command: WorkspaceCommand) => Result<WorkspaceState>
}

/**
 * Applies a photo or measure edit and keeps its resulting plates in one atomic batch. At the
 * project's version limit the edit still applies, but no snapshot is added; the caller can explain
 * that the automatic save was skipped. A no-op edit does not create an empty version.
 */
export function dispatchWithAutoSave(
  workspace: AutoSaveWorkspace,
  command: WorkspaceCommand,
  name: string,
  onLimit?: () => void
): Result<WorkspaceState> {
  const before = workspace.state
  const preview = applyCommand(before, command)
  if (!preview.ok) return preview
  if (preview.value === before) return workspace.dispatch(command)
  if (versionsOf(before).length >= PROJECT_VERSION_LIMIT) {
    const result = workspace.dispatch(command)
    if (result.ok) onLimit?.()
    return result
  }
  return workspace.dispatch({
    type: "batch",
    commands: [command, { type: "version.keep", name }],
  })
}
