import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {appearanceColors, namespaceIcons} from '../../db/tables/appearance'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

export const NamespaceName = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[\w.-]+$/, 'Use letters, numbers, dots, dashes and underscores.')

const NamespaceAppearance = {icon: z.enum(namespaceIcons).optional(), color: z.enum(appearanceColors).optional()}

const NamespaceCreateSchema = z.object({id: z.uuid(), projectId: z.uuid(), name: NamespaceName, ...NamespaceAppearance})
const NamespaceUpdateSchema = z.object({id: z.uuid(), name: NamespaceName.optional(), ...NamespaceAppearance})

export const namespaces = {
  create: defineMutator(NamespaceCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    await tx.mutate.namespace.insert({...args, organizationId: ctx.organization.id})
  }),

  update: defineMutator(NamespaceUpdateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const namespace = orNotFound(await tx.run(zql.namespace.where('id', args.id).one()), 'Namespace')
    await assertProjectRole({tx, ctx, projectId: namespace.projectId, required: 'maintainer'})
    await tx.mutate.namespace.update({...args, updatedAt: Date.now()})
  }),

  delete: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const namespace = orNotFound(await tx.run(zql.namespace.where('id', args.id).one()), 'Namespace')
    await assertProjectRole({tx, ctx, projectId: namespace.projectId, required: 'maintainer'})

    // The FK sets namespace_id to null on the server; mirror it so the optimistic client state matches.
    const keys = await tx.run(zql.translationKey.where('namespaceId', args.id))
    for (const key of keys) {
      await tx.mutate.translationKey.update({id: key.id, namespaceId: null, updatedAt: Date.now()})
    }
    await tx.mutate.namespace.delete({id: args.id})
  }),
}
