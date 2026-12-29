import { useEffect, useMemo, useState } from "react"
import type { KeyboardEvent } from "react"
import { useTranslation } from "react-i18next"
import { GitBranch, History as HistoryIcon, Save } from "lucide-react"
import { cn } from "cn"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { versionTimeline } from "@/domain/workspace/version-tree"
import type { ProjectVersion } from "@/domain/workspace/versions"
import { openDialog } from "@/features/shell/dialogs"
import { useVersionChangesDisabled } from "./version-state"

const NO_VERSIONS: readonly ProjectVersion[] = []

/** A compact, keyboard-navigable timeline below the Prepare bed view. */
export function VersionTimeline() {
  const { t } = useTranslation("history")
  const workspace = useWorkspaceStore()
  const versions = useWorkspace((state) => state.versions ?? NO_VERSIONS)
  const currentVersionId = useWorkspace(
    (state) => state.currentVersionId ?? null
  )
  const disabled = useVersionChangesDisabled()
  const entries = useMemo(() => versionTimeline(versions), [versions])
  const [focusedId, setFocusedId] = useState<string | null>(null)

  useEffect(() => {
    if (entries.some((entry) => entry.version.id === focusedId)) return
    setFocusedId(currentVersionId ?? entries.at(0)?.version.id ?? null)
  }, [entries, focusedId, currentVersionId])

  const focusVersion = (id: string) => {
    setFocusedId(id)
    document.getElementById(`version-${id}`)?.focus()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-version-id]"
    )
    const id = target?.dataset.versionId
    const index = entries.findIndex((entry) => entry.version.id === id)
    if (index < 0) return
    let next = index
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next += 1
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next -= 1
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = entries.length - 1
    else return
    event.preventDefault()
    const entry = entries.at(Math.max(0, Math.min(next, entries.length - 1)))
    if (entry) focusVersion(entry.version.id)
  }
  const save = () => {
    const result = workspace.dispatch({ type: "version.keep" })
    if (!result.ok) {
      toast.error(t("saveFailed"), { description: result.error })
      return
    }
    toast.success(t("saved"))
  }

  return (
    <section
      className="shrink-0 border-t bg-background"
      aria-label={t("title")}
    >
      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
        <HistoryIcon className="size-4" aria-hidden="true" />
        <h2 className="text-sm font-medium">{t("title")}</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openDialog({ kind: "history" })}
        >
          {t("open")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          disabled={disabled}
          onClick={save}
        >
          <Save data-icon="inline-start" />
          {t("save")}
        </Button>
      </div>
      {entries.length === 0 ? (
        <p className="px-3 pb-3 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div
          role="tree"
          aria-label={t("title")}
          className="flex gap-1 overflow-x-auto px-3 pb-3"
          onKeyDown={onKeyDown}
        >
          {entries.map((entry) => {
            const id = entry.version.id
            const current = id === currentVersionId
            const focused =
              focusedId === id || (!focusedId && entry.index === 0)
            return (
              <button
                id={`version-${id}`}
                key={id}
                data-version-id={id}
                type="button"
                role="treeitem"
                aria-level={entry.depth + 1}
                aria-selected={current}
                aria-current={current ? "true" : undefined}
                tabIndex={focused ? 0 : -1}
                className={cn(
                  "flex min-w-0 shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-left text-sm",
                  current ? "border-primary bg-primary/10" : "bg-background",
                  focused && "ring-2 ring-ring ring-offset-2"
                )}
                style={{ marginLeft: `${entry.depth * 0.75}rem` }}
                onFocus={() => setFocusedId(id)}
                onClick={() => openDialog({ kind: "history", versionId: id })}
              >
                {entry.depth > 0 && (
                  <GitBranch className="size-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="max-w-48 truncate">{entry.version.name}</span>
                {current && (
                  <Badge variant="secondary" className="px-1.5 text-[10px]">
                    {t("current")}
                  </Badge>
                )}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
