import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen.ts'
import {assertIsUser} from '../util/assertions.ts'

const MemberStart = z.object({
  id: z.string(),
  createdAt: z.number(),
})
export type MemberStart = z.infer<typeof MemberStart>

export const ListMembersParams = z.object({
  limit: z.number().min(1).max(100).optional(),
  start: MemberStart.optional(),
  dir: z.enum(['forward', 'backward']).default('forward'),
  sortField: z.enum(['createdAt', 'role']).default('createdAt'),
  sortDirection: z.enum(['asc', 'desc']).default('desc'),
})

export const memberQueries = {
  listMembers: defineQuery(ListMembersParams, ({args: {limit, start, dir, sortField, sortDirection}, ctx}) => {
    assertIsUser(ctx)

    const sortOrder = dir === 'forward' ? sortDirection : sortDirection === 'asc' ? 'desc' : 'asc'

    let q = zql.member
      .limit(limit ?? 50)
      .orderBy(sortField, sortOrder)
      .orderBy('id', sortOrder)

    if (start) {
      q = q.start(start, {inclusive: false})
    }

    return q.related('user').where('organizationId', ctx.organization.id)
  }),

  getMember: defineQuery(z.object({id: z.string()}), ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.member.where('id', args.id).where('organizationId', ctx.organization.id).related('user').one()
  }),
}
