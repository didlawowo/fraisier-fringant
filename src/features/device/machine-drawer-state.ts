import { createAtom, useSelector } from "@tanstack/react-store"

const openAtom = createAtom(false)

/** Shows the machine over the right of the page in use, which stays as it is. */
export const openMachineDrawer = () => openAtom.set(() => true)
export const closeMachineDrawer = () => openAtom.set(() => false)
export const useMachineDrawerOpen = () => useSelector(openAtom)

export const MACHINE_DRAWER_ID = "machine-drawer"

let inUse = false

/** What opens over the page or the drawer, which does not tell which of them is in use. */
const ABOVE = "[role=menu], [role=dialog], [role=alertdialog], [role=listbox]"

/**
 * Follows whether the drawer or the page under it was last clicked or focused. The focus alone
 * does not tell: it leaves the drawer with a button that removes itself. Returns how to stop.
 */
export function followMachineDrawerUse() {
  const follow = ({ target }: Event) => {
    if (!(target instanceof Element) || target.closest(ABOVE)) return
    inUse = !!target.closest(`#${MACHINE_DRAWER_ID}`)
  }
  document.addEventListener("pointerdown", follow, true)
  document.addEventListener("focusin", follow, true)
  return () => {
    inUse = false
    document.removeEventListener("pointerdown", follow, true)
    document.removeEventListener("focusin", follow, true)
  }
}

/** Whether the drawer is in use rather than the page under it. */
export const machineDrawerInUse = () => inUse
