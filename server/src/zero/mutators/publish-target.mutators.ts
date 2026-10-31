import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

// Creating and editing targets goes through the API, which encrypts their secrets.
export const publishTargets = {
  setEnabled: defineMutator(z.object({id: z.uuid(), enabled: z.boolean()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const target = orNotFound(await tx.run(zql.publishTarget.where('id', args.id).one()), 'Publish target')
    await assertProjectRole({tx, ctx, projectId: target.projectId, required: 'maintainer'})
    await tx.mutate.publishTarget.update({...args, updatedAt: Date.now()})
  }),

  /** Files already published stay in the storage. */
  delete: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const target = orNotFound(await tx.run(zql.publishTarget.where('id', args.id).one()), 'Publish target')
    await assertProjectRole({tx, ctx, projectId: target.projectId, required: 'maintainer'})
    await tx.mutate.publishTarget.delete({id: args.id})
  }),
}
