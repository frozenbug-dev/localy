import type {GenericEndpointContext} from 'better-auth'
import {APIError, getSessionFromCtx} from 'better-auth/api'
import {z} from 'zod'

import {resolveProjectAccess} from './project-access'

// Kept free of `lib/auth` imports: `lib/auth` registers these hooks.

/**
 * API keys belong to a user and are bound to one project. Requests made with a key act as that user, limited to the
 * project, so the key always has the user's current access there and stops working once they lose it.
 */
export const ProjectApiKeyMetadata = z.object({projectId: z.uuid()})
export type ProjectApiKeyMetadata = z.infer<typeof ProjectApiKeyMetadata>

/** Not `tgpak_`/`tgpat_`: the Tolgee SDK would try to decode a numeric project id from those. */
export const API_KEY_PREFIX = 'lcl_'

/** Before-hook for `/api-key/create`: the key must name a project its owner can access. */
export async function assertCanCreateProjectApiKey(ctx: GenericEndpointContext) {
  const metadata = ProjectApiKeyMetadata.safeParse(ctx.body?.metadata)
  if (!metadata.success) {
    throw new APIError('BAD_REQUEST', {message: 'API keys must be created for a project (metadata.projectId).'})
  }

  const userId = await resolveKeyOwnerId(ctx)
  if (!userId) throw new APIError('UNAUTHORIZED')

  const access = await resolveProjectAccess({userId, projectId: metadata.data.projectId})
  if (!access) {
    throw new APIError('FORBIDDEN', {message: 'You can only create API keys for projects you have access to.'})
  }
}

/** Before-hook for `/api-key/update`: a key stays bound to the project it was created for. */
export function assertProjectApiKeyBindingUnchanged(ctx: GenericEndpointContext) {
  if (ctx.body?.metadata !== undefined) {
    throw new APIError('BAD_REQUEST', {message: 'The project of an API key cannot be changed.'})
  }
}

/** Clients create keys for themselves; server calls name the owner in the body. */
async function resolveKeyOwnerId(ctx: GenericEndpointContext) {
  const session = await getSessionFromCtx(ctx)
  return session?.user.id ?? (ctx.body?.userId as string | undefined)
}
