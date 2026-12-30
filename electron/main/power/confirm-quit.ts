import { dialog } from "electron"
import type { BrowserWindow } from "electron"
import { nativeText } from "../native-text"
import type { MachinePowerService } from "./machine-power-service"

/** Whether the window may close now: a command under way goes on, but nobody sees how it ends. */
export async function confirmQuitDuringPower(
  window: BrowserWindow,
  power: MachinePowerService
): Promise<boolean> {
  if (!power.busy) return true
  const { response } = await dialog.showMessageBox(window, {
    type: "warning",
    buttons: [nativeText("quitPower.quit"), nativeText("quitPower.cancel")],
    defaultId: 1,
    cancelId: 1,
    message: nativeText("quitPower.message"),
    detail: nativeText("quitPower.detail"),
  })
  return response === 0
}
