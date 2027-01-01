import { createAtom, useSelector } from "@tanstack/react-store"

const openAtom = createAtom(false)

/** Shows the machine over the right of the page in use, which stays as it is. */
export const openMachineDrawer = () => openAtom.set(() => true)
export const closeMachineDrawer = () => openAtom.set(() => false)
export const useMachineDrawerOpen = () => useSelector(openAtom)

export const MACHINE_DRAWER_ID = "machine-drawer"

/** Marks the drawer while it is in use, for what listens to the whole window (`keyForViewer`). */
const IN_USE = "data-in-use"

/** What opens over the page or the drawer, which does not tell which of them is in use. */
const ABOVE = "[role=menu], [role=dialog], [role=alertdialog], [role=listbox]"

/**
 * Follows whether the drawer or the page under it was last clicked or focused. The focus alone
 * does not tell: it leaves the drawer with a button that removes itself. Returns how to stop.
 */
export function followMachineDrawerUse() {
  const follow = ({ target }: Event) => {
    if (!(target instanceof Element) || target.closest(ABOVE)) return
    const drawer = document.getElementById(MACHINE_DRAWER_ID)
    drawer?.toggleAttribute(IN_USE, drawer.contains(target))
  }
  document.addEventListener("pointerdown", follow, true)
  document.addEventListener("focusin", follow, true)
  return () => {
    document.removeEventListener("pointerdown", follow, true)
    document.removeEventListener("focusin", follow, true)
  }
}

/** Whether the drawer is in use rather than the page under it. */
export const machineDrawerInUse = () =>
  !!document.getElementById(MACHINE_DRAWER_ID)?.hasAttribute(IN_USE)

/**
 * Closes the drawer on Escape while it is in use, even once its focused button is gone and keys go
 * to the page. A field keeps Escape, which cancels what is typed in it, and so does what is open
 * above the drawer, such as a dialog. Returns how to stop.
 */
export function closeMachineDrawerOnEscape() {
  const close = (event: KeyboardEvent) => {
    const { target } = event
    if (event.key !== "Escape" || event.defaultPrevented) return
    if (!(target instanceof Element)) return
    if (target.closest("input, textarea, [role=textbox]")) return
    const drawer = document.getElementById(MACHINE_DRAWER_ID)
    const lost =
      target === document.body &&
      machineDrawerInUse() &&
      !document.querySelector(ABOVE)
    if (!lost && !drawer?.contains(target)) return
    event.preventDefault()
    closeMachineDrawer()
  }
  document.addEventListener("keydown", close)
  return () => document.removeEventListener("keydown", close)
}
