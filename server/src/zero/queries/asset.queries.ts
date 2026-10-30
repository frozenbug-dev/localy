import * as z from 'zod'

import {Direction, SortDir} from '../util/cursor'

export const ListAssetsParams = z.object({
  cursor: z
    .object({
      id: z.string(),
      createdAt: z.number(),
      direction: Direction,
    })
    .optional(),
  sort: z.object({
    field: z.enum(['createdAt', 'name']).default('createdAt'),
    dir: SortDir,
  }),
  limit: z.number().optional(),
  filters: z
    .object({
      category: z.string().optional(),
    })
    .optional(),
})

export const assetQueries = {
  // listAssets: defineQuery(ListAssetsParams, () => {
  // let q = zql.asset
  //   .where($ => $.cmp('organizationId', '=', ctx.user.organizationId))
  //   .related('tags')
  //   .related('category')
  // if (args.filters?.category) {
  //   q = q.where($ => $.cmp('categoryId', '=', args.filters?.category))
  // }
  // q = applyCursor(q, {cursor: args.cursor, sort: args.sort, limit: args.limit})
  // return q
  // }),
}
