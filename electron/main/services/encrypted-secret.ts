import { chmod, readFile, rm } from "node:fs/promises"
import { safeStorage } from "electron"
import { writeFileAtomic } from "./atomic-write"

/** A secret kept between app sessions. */
export type SecretStore = {
  /** The secret kept; null without one, or when it cannot be read. */
  readonly load: () => Promise<string | null>
  /** Keeps `secret`; false when the system cannot encrypt it, so it lasts this session only. */
  readonly save: (secret: string) => Promise<boolean>
  readonly clear: () => Promise<void>
}

/**
 * The secret in `filePath`, encrypted with the operating system's key store (Electron's
 * safeStorage: the macOS Keychain, Windows' DPAPI), readable by this user only. It is never
 * written unencrypted: without encryption it lasts for the session.
 */
export function encryptedSecret(filePath: string): SecretStore {
  return {
    async load() {
      try {
        // Read first: asking for encryption opens the Keychain, which may question the user,
        // for nothing when no secret was ever kept.
        const encrypted = await readFile(filePath)
        if (!safeStorage.isEncryptionAvailable()) return null
        return safeStorage.decryptString(encrypted)
      } catch {
        return null
      }
    },
    async save(secret) {
      if (!safeStorage.isEncryptionAvailable()) return false
      await writeFileAtomic(filePath, safeStorage.encryptString(secret))
      await chmod(filePath, 0o600)
      return true
    },
    async clear() {
      await rm(filePath, { force: true })
    },
  }
}
