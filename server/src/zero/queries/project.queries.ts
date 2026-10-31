import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {assertIsUser} from '../util/assertions'
import {visibleProjects} from '../util/project-access'

export const projectQueries = {
  listProjects: defineQuery(({ctx}) => {
    assertIsUser(ctx)

    return visibleProjects(ctx)
      .orderBy('name', 'asc')
      .related('languages', languages => languages.orderBy('isBase', 'desc').orderBy('code', 'asc'))
      .related('namespaces')
  }),

  getProject: defineQuery(z.object({slug: z.string()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return visibleProjects(ctx)
      .where('slug', args.slug)
      .related('languages', languages => languages.orderBy('isBase', 'desc').orderBy('code', 'asc'))
      .related('namespaces', namespaces => namespaces.orderBy('name', 'asc'))
      .related('members', members => members.where('userId', ctx.user.id).related('assignedLanguages'))
      .one()
  }),
}
