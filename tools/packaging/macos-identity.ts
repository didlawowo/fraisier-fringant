import { createHash } from "node:crypto"
import { readFile, readdir, writeFile } from "node:fs/promises"
import path from "node:path"
import type { AfterPackContext } from "electron-builder"

/**
 * macOS tells apps apart by the UUID in their executables when it decides which may use the
 * local network. Electron ships its executables built, so every app made with the same Electron
 * has the same UUIDs: macOS takes one for another and can refuse the machine to OpenSpindle,
 * though the user allowed it. Each executable gets a UUID of its own instead, the same in every
 * build so that the user's choice lasts across updates.
 */

const FAT_MAGIC = 0xcafebabe
const THIN_MAGIC_64 = 0xfeedfacf
const LC_UUID = 0x1b
const HEADER_BYTES = 32

/** Where each architecture's part of a Mach-O file starts. */
function slices(file: Buffer): number[] {
  if (file.readUInt32BE(0) !== FAT_MAGIC) return [0]
  const count = file.readUInt32BE(4)
  return Array.from({ length: count }, (_, index) =>
    file.readUInt32BE(8 + index * 20 + 8)
  )
}

/** A UUID made from a name, the same each time. */
function uuidOf(name: string): Buffer {
  const uuid = createHash("sha256").update(name).digest().subarray(0, 16)
  uuid[6] = (uuid[6] & 0x0f) | 0x80
  uuid[8] = (uuid[8] & 0x3f) | 0x80
  return uuid
}

/** Writes the UUIDs made from `name` into a Mach-O file, one for each architecture. */
export function withOwnUuid(contents: Buffer, name: string): Buffer {
  const file = Buffer.from(contents)
  for (const start of slices(file)) {
    if (file.readUInt32LE(start) !== THIN_MAGIC_64)
      throw new Error(`${name} is not a 64-bit Mach-O executable.`)
    const cpu = file.readUInt32LE(start + 4)
    const commands = file.readUInt32LE(start + 16)
    let at = start + HEADER_BYTES
    let written = false
    for (let index = 0; index < commands; index++) {
      if (file.readUInt32LE(at) === LC_UUID) {
        uuidOf(`${name}/${cpu}`).copy(file, at + 8)
        written = true
      }
      at += file.readUInt32LE(at + 4)
    }
    if (!written) throw new Error(`${name} has no UUID to replace.`)
  }
  return file
}

/** Gives the packed macOS app and its helpers UUIDs of their own, before they are signed. */
export async function identifyMacApp(context: AfterPackContext): Promise<void> {
  if (context.electronPlatformName !== "darwin") return
  const { appInfo } = context.packager
  const app = path.join(context.appOutDir, `${appInfo.productFilename}.app`)
  const frameworks = path.join(app, "Contents/Frameworks")
  const helpers = (await readdir(frameworks)).filter((entry) =>
    entry.endsWith(".app")
  )
  for (const bundle of [app, ...helpers.map((e) => path.join(frameworks, e))]) {
    const name = path.basename(bundle, ".app")
    const executable = path.join(bundle, "Contents/MacOS", name)
    const contents = await readFile(executable)
    await writeFile(executable, withOwnUuid(contents, `${appInfo.id}/${name}`))
  }
}
