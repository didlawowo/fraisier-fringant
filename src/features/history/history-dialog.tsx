import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { CircleAlert, GitBranch, Pencil, RotateCcw, Trash2 } from "lucide-react"
import { cn } from "cn"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { changedPlates, versionTimeline } from "@/domain/workspace/version-tree"
import type { ProjectVersion } from "@/domain/workspace/versions"
import type { WorkspaceCommand } from "@/domain/workspace/workspace"
import { AppDialog } from "@/features/shell/app-dialog"
import { hasProbingWork, useVersionChangesDisabled } from "./version-state"

const NO_VERSIONS: readonly ProjectVersion[] = []

type PendingAction = "return" | "variant"

/** The full history: branches, plate differences, and the version actions. */
export function HistoryDialog({
  versionId,
  onClose,
}: {
  versionId?: string
  onClose: () => void
}) {
  const { t, i18n } = useTranslation("history")
  const workspace = useWorkspaceStore()
  const versions = useWorkspace((state) => state.versions ?? NO_VERSIONS)
  const currentVersionId = useWorkspace(
    (state) => state.currentVersionId ?? null
  )
  const plates = useWorkspace((state) => state.plates)
  const disabled = useVersionChangesDisabled()
  const timeline = useMemo(() => versionTimeline(versions), [versions])
  const [selectedId, setSelectedId] = useState<string | null>(
    versionId ?? currentVersionId ?? timeline.at(-1)?.version.id ?? null
  )
  const [name, setName] = useState("")
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const selected = versions.find((version) => version.id === selectedId) ?? null

  useEffect(() => {
    if (selectedId && versions.some((version) => version.id === selectedId))
      return
    setSelectedId(currentVersionId ?? timeline.at(-1)?.version.id ?? null)
  }, [selectedId, versions, timeline, currentVersionId])
  useEffect(() => {
    setName(selected?.name ?? "")
    setPendingAction(null)
    setConfirmDelete(false)
  }, [selected?.id])

  const differences = useMemo(
    () => (selected ? changedPlates(selected.plates, plates) : []),
    [selected, plates]
  )
  const parent = selected?.parentId
    ? versions.find((version) => version.id === selected.parentId)
    : null
  const probing = selected
    ? hasProbingWork([...plates, ...selected.plates])
    : false
  const date = (version: ProjectVersion) => {
    const value = new Date(version.createdAt)
    if (Number.isNaN(value.getTime())) return String(version.createdAt)
    return new Intl.DateTimeFormat(i18n.language, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(value)
  }

  const perform = (action: PendingAction) => {
    if (!selected || disabled) return
    setPendingAction(null)
    if (action === "return") {
      const result = workspace.dispatch({
        type: "version.return",
        versionId: selected.id,
      })
      if (!result.ok) {
        toast.error(t("returnFailed"), { description: result.error })
        return
      }
      onClose()
      return
    }
    const commands: WorkspaceCommand[] = [
      { type: "version.return", versionId: selected.id },
      {
        type: "version.keep",
        name: t("variantName", { name: selected.name }),
        parentId: selected.id,
      },
    ]
    const result = workspace.dispatch({ type: "batch", commands })
    if (!result.ok) {
      toast.error(t("returnFailed"), { description: result.error })
      return
    }
    onClose()
  }
  const request = (action: PendingAction) => {
    if (disabled || !selected) return
    if (probing) {
      setPendingAction(action)
      return
    }
    perform(action)
  }
  const rename = () => {
    if (!selected || disabled) return
    const result = workspace.dispatch({
      type: "version.rename",
      versionId: selected.id,
      name,
    })
    if (!result.ok) {
      toast.error(t("renameFailed"), { description: result.error })
      return
    }
    toast.success(t("saved"))
  }
  const remove = () => {
    if (!selected || disabled) return
    const result = workspace.dispatch({
      type: "version.remove",
      versionId: selected.id,
    })
    if (!result.ok) {
      toast.error(t("removeFailed"), { description: result.error })
      return
    }
    setConfirmDelete(false)
  }
  const save = () => {
    if (disabled) return
    const result = workspace.dispatch({ type: "version.keep" })
    if (!result.ok) {
      toast.error(t("saveFailed"), { description: result.error })
      return
    }
    toast.success(t("saved"))
  }

  return (
    <AppDialog
      title={t("title")}
      description={t("description")}
      width="wide"
      onClose={onClose}
      footer={<Button onClick={onClose}>{t("close")}</Button>}
    >
      <div className="flex flex-col gap-5">
        {disabled && (
          <Alert variant="warning">
            <CircleAlert />
            <AlertDescription>{t("running")}</AlertDescription>
          </Alert>
        )}
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="flex min-w-0 flex-col gap-2">
            <h3 className="text-sm font-medium">{t("title")}</h3>
            <div className="flex max-h-72 flex-col gap-1 overflow-y-auto pr-1">
              {timeline.map(({ version }) => {
                const current = version.id === currentVersionId
                const chosen = version.id === selectedId
                return (
                  <button
                    key={version.id}
                    type="button"
                    className={cn(
                      "flex items-center gap-2 rounded-md border px-2 py-2 text-left text-sm",
                      chosen ? "border-primary bg-primary/10" : "bg-background"
                    )}
                    aria-pressed={chosen}
                    onClick={() => setSelectedId(version.id)}
                  >
                    {version.parentId && (
                      <GitBranch
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {version.name}
                    </span>
                    {current && (
                      <Badge variant="secondary">{t("current")}</Badge>
                    )}
                  </button>
                )
              })}
              {!versions.length && (
                <p className="text-sm text-muted-foreground">{t("empty")}</p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={save}
            >
              {t("save")}
            </Button>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {selected ? (
              <>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-medium">{selected.name}</h3>
                    {selected.id === currentVersionId && (
                      <Badge variant="secondary">{t("current")}</Badge>
                    )}
                    {selected.parentId && (
                      <Badge variant="outline">{t("branch")}</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {date(selected)}
                    {parent ? ` · ${t("from", { name: parent.name })}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => request("return")}
                  >
                    <RotateCcw data-icon="inline-start" />
                    {t("return")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => request("variant")}
                  >
                    <GitBranch data-icon="inline-start" />
                    {t("variant")}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="version-name" className="text-sm font-medium">
                    {t("name")}
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="version-name"
                      value={name}
                      disabled={disabled}
                      onChange={(event) => setName(event.currentTarget.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault()
                          rename()
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={disabled || !name.trim()}
                      onClick={rename}
                    >
                      <Pencil data-icon="inline-start" />
                      {t("rename")}
                    </Button>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium">{t("differences")}</h4>
                  {differences.length ? (
                    <ul className="mt-2 flex flex-col gap-1">
                      {differences.map((difference) => (
                        <li
                          key={difference.plateId}
                          className="flex items-center gap-2 text-sm"
                        >
                          <Badge variant="outline">{t(difference.kind)}</Badge>
                          <span className="truncate">
                            {difference.name || difference.plateId}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">
                      {t("noDifferences")}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="self-start text-destructive"
                  disabled={disabled}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 data-icon="inline-start" />
                  {t("remove")}
                </Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("noSelection")}
              </p>
            )}
          </div>
        </div>
        {pendingAction && selected && (
          <Alert variant="warning">
            <CircleAlert />
            <AlertTitle>{t("probeWarning")}</AlertTitle>
            <AlertDescription>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPendingAction(null)}
                >
                  {t("cancel")}
                </Button>
                <Button size="sm" onClick={() => perform(pendingAction)}>
                  {pendingAction === "variant"
                    ? t("variant")
                    : t("confirmReturn")}
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}
        {confirmDelete && selected && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>{t("deleteTitle")}</AlertTitle>
            <AlertDescription>
              <p>{t("deleteDescription")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  {t("cancel")}
                </Button>
                <Button variant="destructive" size="sm" onClick={remove}>
                  {t("confirmDelete")}
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </AppDialog>
  )
}
