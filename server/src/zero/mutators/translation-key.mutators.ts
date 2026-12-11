import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'
import {writeTranslation} from '../util/translations'

export const KeyName = z.string().trim().min(1).max(255).regex(/^\S+$/, 'Keys cannot contain spaces.')

const KeyCreateSchema = z.object({
  id: z.uuid(),
  projectId: z.uuid(),
  namespaceId: z.uuid().nullish(),
  name: KeyName,
  description: z.string().trim().max(500).nullish(),
  /** Initial values, e.g. the base language from the key dialog or every column of the quick-add row. */
  translations: z
    .array(z.object({id: z.uuid(), languageId: z.uuid(), value: z.string().min(1).max(10_000)}))
    .max(100)
    .default([]),
})

const KeyUpdateSchema = z.object({
  id: z.uuid(),
  namespaceId: z.uuid().nullish(),
  name: KeyName.optional(),
  description: z.string().trim().max(500).nullish(),
})

export const translationKeys = {
  create: defineMutator(KeyCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    const organizationId = ctx.organization.id

    await tx.mutate.translationKey.insert({
      id: args.id,
      organizationId,
      projectId: args.projectId,
      namespaceId: args.namespaceId ?? null,
      name: args.name,
      description: args.description ?? null,
    })

    // On the server, triggers already created an untranslated row per language; these fill in the initial values.
    // Only maintainers create keys, and their values still need a translator's review.
    for (const translation of args.translations) {
      await writeTranslation({
        tx,
        ...translation,
        organizationId,
        projectId: args.projectId,
        keyId: args.id,
        isVerified: false,
      })
    }
  }),

  update: defineMutator(KeyUpdateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.id).one()), 'Key')
    await assertProjectRole({tx, ctx, projectId: key.projectId, required: 'maintainer'})
    await tx.mutate.translationKey.update({...args, updatedAt: Date.now()})
  }),

  delete: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.id).one()), 'Key')
    await assertProjectRole({tx, ctx, projectId: key.projectId, required: 'maintainer'})
    await tx.mutate.translationKey.delete({id: args.id})
  }),
}
