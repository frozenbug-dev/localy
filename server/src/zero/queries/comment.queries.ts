import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const commentQueries = {
  /**
   * Every thread on a key's translation in a language, newest first. Only the newest can be open, since a new thread
   * can't start before the open one is resolved.
   */
  listThreads: defineQuery(z.object({keyId: z.uuid(), languageId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.commentThread
      .where('keyId', args.keyId)
      .where('languageId', args.languageId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .orderBy('createdAt', 'desc')
      .related('resolvedBy')
      .related('comments', comments => comments.orderBy('createdAt', 'asc').related('author'))
  }),
}

/** Narrows a key's `commentThreads` to the open ones in `languageIds` (at most one per language). */
export function openThreadsIn(languageIds: readonly string[]) {
  return (threads: typeof zql.commentThread) =>
    threads.where('languageId', 'IN', languageIds).where('resolvedAt', 'IS', null)
}
