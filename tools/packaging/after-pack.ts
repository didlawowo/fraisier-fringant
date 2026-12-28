import type { AfterPackContext } from "electron-builder"
import { afterPack as writeCredits } from "./chromium-licenses.ts"
import { identifyMacApp } from "./macos-identity.ts"

/** electron-builder's afterPack hook, which runs before the app is signed. */
export async function afterPack(context: AfterPackContext): Promise<void> {
  await writeCredits(context)
  await identifyMacApp(context)
}
