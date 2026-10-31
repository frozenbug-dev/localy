import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const projectMemberQueries = {
  listProjectMembers: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return (
      zql.projectMember
        .where('projectId', args.projectId)
        .where('organizationId', ctx.organization.id)
        .whereExists('project', visibleProjectFilter(ctx))
        .orderBy('createdAt', 'asc')
        .related('user')
        // Zero can't order junction relationships yet; the members list sorts the codes itself.
        .related('assignedLanguages')
    )
  }),

  listWorkspaceMembers: defineQuery(({ctx}) => {
    assertIsUser(ctx)

    return zql.member.where('organizationId', ctx.organization.id).related('user')
  }),
}
