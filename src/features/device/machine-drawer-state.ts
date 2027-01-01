import { createAtom, useSelector } from "@tanstack/react-store"

const openAtom = createAtom(false)

/** Shows the machine over the right of the page in use, which stays as it is. */
export const openMachineDrawer = () => openAtom.set(() => true)
export const closeMachineDrawer = () => openAtom.set(() => false)
export const useMachineDrawerOpen = () => useSelector(openAtom)

export const MACHINE_DRAWER_ID = "machine-drawer"

/** Whether the drawer is in use rather than the page under it. */
export const machineDrawerFocused = () =>
  !!document.activeElement?.closest(`#${MACHINE_DRAWER_ID}`)
