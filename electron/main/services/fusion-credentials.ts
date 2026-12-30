import { encryptedSecret } from "./encrypted-secret"
import type { SecretStore } from "./encrypted-secret"

/** Where the Fusion connection's token is kept between app sessions. */
export type FusionCredentials = SecretStore

const TOKEN = /^[A-Za-z0-9_-]{43}$/

/** The token in `filePath`, encrypted; null for one that is not a Fusion connection's. */
export function storedFusionCredentials(filePath: string): FusionCredentials {
  const secret = encryptedSecret(filePath)
  return {
    ...secret,
    async load() {
      const token = await secret.load()
      return token !== null && TOKEN.test(token) ? token : null
    },
  }
}
