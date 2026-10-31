import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertCanTranslate} from '../util/project-access'
import {orNotFound} from '../util/rows'

const TranslationSetSchema = z.object({
  id: z.uuid(),
  keyId: z.uuid(),
  languageId: z.uuid(),
  value: z.string().max(10_000),
})

export const translations = {
  /** Upserts the translation of a key in a language. An empty value marks it untranslated again. */
  set: defineMutator(TranslationSetSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.keyId).one()), 'Key')
    await assertCanTranslate({tx, ctx, projectId: key.projectId, languageId: args.languageId})

    const existing = await tx.run(zql.translation.where('keyId', args.keyId).where('languageId', args.languageId).one())

    if (existing && args.value === '') return tx.mutate.translation.delete({id: existing.id})
    if (existing) return tx.mutate.translation.update({id: existing.id, value: args.value, updatedAt: Date.now()})
    if (args.value === '') return

    await tx.mutate.translation.insert({
      id: args.id,
      organizationId: ctx.organization.id,
      projectId: key.projectId,
      keyId: args.keyId,
      languageId: args.languageId,
      value: args.value,
    })
  }),
}
