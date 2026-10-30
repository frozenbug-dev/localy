import {errors} from '../../lib/errors/catalog'
import {storeSquareImage} from '../../lib/stored-image'
import type {UserAuthContext} from '../../zero/schema'
import {ZeroForbidden} from '../../zero/util/errors'
import {assertProjectRole} from '../../zero/util/project-access'
import {zeroDatabase} from '../zero/zero-database'

/** Stores a project's logo and points the project at it; maintainers only (same rule as the Zero mutators). */
export async function uploadLogo(ctx: UserAuthContext, {projectId, file}: {projectId: string; file: File}) {
  await zeroDatabase
    .transaction(tx => assertProjectRole({tx, ctx, projectId, required: 'maintainer'}))
    .catch(error => {
      throw error instanceof ZeroForbidden ? errors.FORBIDDEN() : error
    })

  const logo = await storeSquareImage(file, {folder: `projects/${projectId}`, name: 'logo', size: 256})
  await zeroDatabase.transaction(tx => tx.mutate.project.update({id: projectId, logo, updatedAt: Date.now()}))

  return {logo}
}
