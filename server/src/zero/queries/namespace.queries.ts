import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const namespaceQueries = {
  /** Each namespace carries its number of keys in `keys`, so the key rows themselves aren't synced. */
  listNamespaces: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.namespace
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .orderBy('name', 'asc')
      .related('keys', keys => keys.count())
  }),

  countKeysWithoutNamespace: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.translationKey
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .where('namespaceId', 'IS', null)
      .whereExists('project', visibleProjectFilter(ctx))
      .count()
  }),
}
