import {auth} from '../../lib/auth'
import {ProjectApiKeyMetadata} from './key-binding'
import {resolveProjectAccess, type ProjectAccess} from './project-access'

export interface ApiKeyPrincipal extends ProjectAccess {
  userId: string
}

/** The user and project a key acts for; null when the key is unknown, disabled, expired, or lost its access. */
export async function authenticateApiKey(key: string): Promise<ApiKeyPrincipal | null> {
  const verification = await auth.api.verifyApiKey({body: {key}})
  if (!verification.valid || !verification.key) return null

  const metadata = ProjectApiKeyMetadata.safeParse(verification.key.metadata)
  if (!metadata.success) return null

  const userId = verification.key.referenceId
  const access = await resolveProjectAccess({userId, projectId: metadata.data.projectId})
  return access && {...access, userId}
}
