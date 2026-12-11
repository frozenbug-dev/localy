import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {ZeroError} from '../util/errors'
import {assertCanTranslate, assertProjectRole, findProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'
import {translationSources, verificationAfterWrite, writeTranslation} from '../util/translations'

const TranslationSetSchema = z.object({
  id: z.uuid(),
  keyId: z.uuid(),
  languageId: z.uuid(),
  value: z.string().max(10_000),
  /** Decides whether the write counts as reviewed (see `verificationAfterWrite`). */
  source: z.enum(translationSources),
})

const TranslationSetVerifiedSchema = z.object({
  id: z.uuid(),
  isVerified: z.boolean(),
})

export const translations = {
  /** Sets the translation of a key in a language. An empty value marks it untranslated again. */
  set: defineMutator(TranslationSetSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const key = orNotFound(await tx.run(zql.translationKey.where('id', args.keyId).one()), 'Key')
    await assertCanTranslate({tx, ctx, projectId: key.projectId, languageId: args.languageId})

    const language = orNotFound(await tx.run(zql.language.where('id', args.languageId).one()), 'Language')
    const value = args.value === '' ? null : args.value

    await writeTranslation({
      tx,
      id: args.id,
      organizationId: ctx.organization.id,
      projectId: key.projectId,
      keyId: args.keyId,
      languageId: args.languageId,
      value,
      isVerified: verificationAfterWrite({
        source: args.source,
        role: await findProjectRole({tx, ctx, projectId: key.projectId}),
        isBaseLanguage: language.isBase === true,
        value,
      }),
    })
  }),

  /** Marks a translation reviewed, or back to unreviewed. Any project member except viewers may. */
  setVerified: defineMutator(TranslationSetVerifiedSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const translation = orNotFound(await tx.run(zql.translation.where('id', args.id).one()), 'Translation')
    await assertProjectRole({tx, ctx, projectId: translation.projectId, required: 'translator'})

    const language = orNotFound(await tx.run(zql.language.where('id', translation.languageId).one()), 'Language')
    if (args.isVerified && language.isBase) throw new ZeroError('Base-language text is not reviewed.')
    if (args.isVerified && translation.value === null) throw new ZeroError('Add a translation before verifying it.')

    await tx.mutate.translation.update({id: args.id, isVerified: args.isVerified, updatedAt: Date.now()})
  }),
}
