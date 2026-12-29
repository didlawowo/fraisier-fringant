import type { Result } from "@/domain/primitives"
import { applyCommand } from "@/domain/workspace/workspace"
import type {
  WorkspaceCommand,
  WorkspaceState,
} from "@/domain/workspace/workspace"

/**
 * Applies a command and keeps the work it leaves as a version, as one step to undo. When the
 * version cannot be kept, as at a project's limit, the command applies alone and `onSkipped` gets
 * the reason. A command that changes nothing keeps no version.
 */
export function dispatchAndKeep(
  workspace: {
    readonly state: WorkspaceState
    dispatch: (command: WorkspaceCommand) => Result<WorkspaceState>
  },
  command: WorkspaceCommand,
  name: string,
  onSkipped: (reason: string) => void
): Result<WorkspaceState> {
  const applied = applyCommand(workspace.state, command)
  if (!applied.ok || applied.value === workspace.state)
    return workspace.dispatch(command)
  const kept = workspace.dispatch({
    type: "batch",
    commands: [command, { type: "version.keep", name }],
  })
  if (kept.ok) return kept
  const alone = workspace.dispatch(command)
  if (alone.ok) onSkipped(kept.error)
  return alone
}
