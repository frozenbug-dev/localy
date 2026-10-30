import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const namespaceQueries = {
  /** Zero has no count aggregate, so key counts are derived from the (translation-less) key rows. */
  listNamespaces: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.namespace
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .orderBy('name', 'asc')
      .related('keys', keys => keys.orderBy('id', 'asc'))
  }),

  listKeysWithoutNamespace: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.translationKey
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .where('namespaceId', 'IS', null)
      .whereExists('project', visibleProjectFilter(ctx))
  }),
}
