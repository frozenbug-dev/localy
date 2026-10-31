import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const publishTargetQueries = {
  /** Only maintainers manage where translations are published, so only they see the targets. */
  listPublishTargets: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.publishTarget
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx, 'maintainer'))
      .orderBy('createdAt', 'asc')
  }),
}
