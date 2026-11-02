import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertCanTranslate} from '../util/project-access'
import {orNotFound} from '../util/rows'
import {writeTranslation} from '../util/translations'

const TranslationSetSchema = z.object({
  id: z.uuid(),
  keyId: z.uuid(),
  languageId: z.uuid(),
  value: z.string().max(10_000),
})

export const translations = {
  /** Sets the translation of a key in a language. An empty value marks it untranslated again. */
  set: defineMutator(TranslationSetSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.keyId).one()), 'Key')
    await assertCanTranslate({tx, ctx, projectId: key.projectId, languageId: args.languageId})

    await writeTranslation({
      tx,
      id: args.id,
      organizationId: ctx.organization.id,
      projectId: key.projectId,
      keyId: args.keyId,
      languageId: args.languageId,
      value: args.value === '' ? null : args.value,
    })
  }),
}
