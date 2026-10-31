import {storeSquareImage} from '../../lib/stored-image'
import type {UserAuthContext} from '../../zero/schema'
import {requireProjectRole} from '../zero/require-project-role'
import {zeroDatabase} from '../zero/zero-database'

/** Stores a project's logo and points the project at it; maintainers only (same rule as the Zero mutators). */
export async function uploadLogo(ctx: UserAuthContext, {projectId, file}: {projectId: string; file: File}) {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})

  const logo = await storeSquareImage(file, {folder: `projects/${projectId}`, name: 'logo', size: 256})
  await zeroDatabase.transaction(tx => tx.mutate.project.update({id: projectId, logo, updatedAt: Date.now()}))

  return {logo}
}
