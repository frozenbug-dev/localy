import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import type {UserAuthContext} from '../schema'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'
import {openThreadsIn} from './comment.queries'

const KeyStart = z.object({
  id: z.string(),
  name: z.string(),
})
export type KeyStart = z.infer<typeof KeyStart>

/** `default` selects keys without a namespace; omitting it selects keys from every namespace. */
export const NamespaceFilter = z.union([z.literal('default'), z.uuid()])

const KeyFilters = z.object({
  projectId: z.uuid(),
  namespace: NamespaceFilter.optional(),
  search: z.string().max(255).optional(),
})

const ListKeysParams = KeyFilters.extend({
  languageIds: z.array(z.uuid()),
  limit: z.number().min(1).max(200).optional(),
  start: KeyStart.nullish(),
  dir: z.enum(['forward', 'backward']).default('forward'),
})

export const translationKeyQueries = {
  listKeys: defineQuery(ListKeysParams, ({args, ctx}) => {
    assertIsUser(ctx)

    const sortOrder = args.dir === 'forward' ? 'asc' : 'desc'
    let keys = filteredKeys(ctx, args)
      .limit(args.limit ?? 50)
      .orderBy('name', sortOrder)
      .orderBy('id', sortOrder)
    if (args.start) keys = keys.start(args.start, {inclusive: false})

    return withGridRelations(keys, args.languageIds)
  }),

  getKey: defineQuery(z.object({id: z.string(), languageIds: z.array(z.uuid())}), ({args, ctx}) => {
    assertIsUser(ctx)

    const key = zql.translationKey
      .where('id', args.id)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
    return withGridRelations(key, args.languageIds).one()
  }),
}

function filteredKeys(ctx: UserAuthContext, filters: z.infer<typeof KeyFilters>) {
  let keys = zql.translationKey
    .where('projectId', filters.projectId)
    .where('organizationId', ctx.organization.id)
    .whereExists('project', visibleProjectFilter(ctx))

  if (filters.namespace === 'default') keys = keys.where('namespaceId', 'IS', null)
  else if (filters.namespace) keys = keys.where('namespaceId', filters.namespace)

  if (filters.search) keys = keys.where('name', 'ILIKE', `%${escapeLikePattern(filters.search)}%`)

  return keys
}

function withGridRelations(keys: typeof zql.translationKey, languageIds: string[]) {
  return keys
    .related('namespace')
    .related('translations', translations => translations.where('languageId', 'IN', languageIds))
    .related('commentThreads', openThreadsIn(languageIds))
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, character => `\\${character}`)
}
