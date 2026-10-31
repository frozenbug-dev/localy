import type {ProjectRole} from '../../db/tables/project-roles'
import {errors} from '../../lib/errors/catalog'
import type {UserAuthContext} from '../../zero/schema'
import {ZeroForbidden} from '../../zero/util/errors'
import {assertProjectRole} from '../../zero/util/project-access'
import {zeroDatabase} from './zero-database'

/** The Zero mutators' project role check for API routes; throws the API's FORBIDDEN error instead of Zero's. */
export async function requireProjectRole(
  ctx: UserAuthContext,
  {projectId, required}: {projectId: string; required: ProjectRole}
) {
  await zeroDatabase
    .transaction(tx => assertProjectRole({tx, ctx, projectId, required}))
    .catch(error => {
      throw error instanceof ZeroForbidden ? errors.FORBIDDEN() : error
    })
}
