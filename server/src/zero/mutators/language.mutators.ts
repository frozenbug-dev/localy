import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {ZeroError} from '../util/errors'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

export const LanguageCode = z
  .string()
  .trim()
  .min(2)
  .max(35)
  .regex(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/, 'Use a BCP-47 code, e.g. en or de-AT.')
export const LanguageName = z.string().trim().min(1).max(80)

const LanguageCreateSchema = z.object({id: z.uuid(), projectId: z.uuid(), code: LanguageCode, name: LanguageName})
const LanguageUpdateSchema = z.object({id: z.uuid(), code: LanguageCode.optional(), name: LanguageName.optional()})
const LanguageIdSchema = z.object({id: z.uuid()})

export const languages = {
  create: defineMutator(LanguageCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    await tx.mutate.language.insert({...args, organizationId: ctx.organization.id, isBase: false})
  }),

  update: defineMutator(LanguageUpdateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const language = orNotFound(await tx.run(zql.language.where('id', args.id).one()), 'Language')
    await assertProjectRole({tx, ctx, projectId: language.projectId, required: 'maintainer'})
    await tx.mutate.language.update({...args, updatedAt: Date.now()})
  }),

  setBase: defineMutator(LanguageIdSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const language = orNotFound(await tx.run(zql.language.where('id', args.id).one()), 'Language')
    await assertProjectRole({tx, ctx, projectId: language.projectId, required: 'maintainer'})

    const currentBase = await tx.run(zql.language.where('projectId', language.projectId).where('isBase', true))
    for (const base of currentBase) {
      await tx.mutate.language.update({id: base.id, isBase: false, updatedAt: Date.now()})
    }
    await tx.mutate.language.update({id: args.id, isBase: true, updatedAt: Date.now()})
  }),

  delete: defineMutator(LanguageIdSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const language = orNotFound(await tx.run(zql.language.where('id', args.id).one()), 'Language')
    await assertProjectRole({tx, ctx, projectId: language.projectId, required: 'maintainer'})
    if (language.isBase) throw new ZeroError('Set another base language before deleting this one.')
    await tx.mutate.language.delete({id: args.id})
  }),
}
