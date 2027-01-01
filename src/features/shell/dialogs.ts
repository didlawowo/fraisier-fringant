import { createAtom, useSelector } from "@tanstack/react-store"
import type { FoundObstacles } from "@/features/bed-photo/find-obstacles"
import type { ImportPlan } from "@/app/workspace/import-plan"
import type { ProjectCandidate } from "@/features/project/use-project"
import type { PowerAction } from "@/platform/contract/machine-power"
import type { SettingsSection } from "@/features/settings/settings-dialog"

/** Every dialog of the workspace. One is open at a time; the dialog host renders it. */
export type WorkspaceDialog =
  | { readonly kind: "device" }
  | { readonly kind: "device-configuration" }
  /** Turning the machine's outlet on or off, or restarting the machine: asks first. */
  | { readonly kind: "machine-power"; readonly action: PowerAction }
  /** The Models library; closing it goes back to the dialog it opened from. */
  | { readonly kind: "models"; readonly back?: WorkspaceDialog }
  | { readonly kind: "height-map" }
  | { readonly kind: "set-origin" }
  | { readonly kind: "fusion" }
  | {
      readonly kind: "fusion-pairing"
      readonly requestId: string
      readonly returnToFusion: boolean
    }
  | { readonly kind: "stock"; readonly plateId: string }
  /** A fixture definition of a bed setup of a device's profile, edited. */
  | {
      readonly kind: "fixture-definition"
      readonly profileId: string
      readonly bedSetupId: string
      readonly definitionId: string
    }
  /** A fixture of the plate's bed setup to add to it, chosen by its picture. */
  | { readonly kind: "add-fixture"; readonly plateId: string }
  | {
      readonly kind: "tools"
      /** Assigning a plate's tool table entry; the library is only managed otherwise. */
      readonly assign?: {
        readonly plateId: string
        readonly number: number | null
      }
    }
  | {
      readonly kind: "source"
      readonly plateId: string
      readonly operationId: string | null
    }
  | {
      readonly kind: "add-operation"
      /** Opens the PCB importer directly. */
      readonly preset?: "pcb" | "contour"
    }
  /** The pieces and clamps the bed's photo shows, chosen for new plates. */
  | { readonly kind: "bed-pieces" }
  /** What a photo taken by hand shows on a plate's bed that the project does not have. */
  | {
      readonly kind: "bed-obstacles"
      readonly plateId: string
      readonly found: FoundObstacles
    }
  /** A probing operation from a strategy and a probe of the tool library that performs it. */
  | { readonly kind: "probing" }
  /** Starting a new project over unsaved changes: save them, discard them, or cancel. */
  | { readonly kind: "new-project" }
  /** Opening a project over unsaved changes: save them, discard them, or cancel. */
  | { readonly kind: "open-project"; readonly candidate: ProjectCandidate }
  /** What opening a project converted or left out. */
  | { readonly kind: "project-report"; readonly report: ProjectCandidate }
  /** An opened project whose bed was measured: checking it, or measuring it again. */
  | { readonly kind: "measured-project" }
  /** The app's settings: appearance, PCB conversion, logging and error reports. */
  | { readonly kind: "settings"; readonly section?: SettingsSection }
  /** The project's settings, such as its design rules. */
  | { readonly kind: "workspace-settings" }
  /** Saved versions, their branches and the actions that restore or branch from them. */
  | { readonly kind: "history"; readonly versionId?: string }
  /** The machine's G-code, code by code; closing it goes back to the dialog it opened from. */
  | { readonly kind: "gcode-glossary"; readonly back?: WorkspaceDialog }
  /** Files read for importing, and what to ask first: their plate, splits and issues. */
  | { readonly kind: "import"; readonly plan: ImportPlan }

const dialogAtom = createAtom<WorkspaceDialog | null>(null)

export const openDialog = (dialog: WorkspaceDialog) =>
  dialogAtom.set(() => dialog)
export const closeDialog = () => dialogAtom.set(() => null)
export const useOpenDialog = () => useSelector(dialogAtom)
/** The open dialog, for handlers that run outside rendering (menu commands). */
export const currentDialog = () => dialogAtom.get()
