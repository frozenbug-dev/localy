import {defineMutator} from '@rocicorp/zero'
// import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {assertIsUser} from '../util/assertions'

export const AssetCreateSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  categoryId: z.string().nullish(),
  tagIds: z.array(z.string()).default([]),
  purchaseDate: z.iso.date().nullish(),
  purchasePrice: z.number().nullish(),
  warrantyEndDate: z.iso.date().nullish(),
})

export const assets = {
  create: defineMutator(AssetCreateSchema, async ({ctx}) => {
    assertIsUser(ctx)

    // example code
    // const assetId = uuidv7()
    // await tx.mutate.asset.insert({
    //   id: assetId,
    //   organizationId: ctx.organization.id,
    //   name: args.name,
    //   description: args.description,
    //   purchaseDate: args.purchaseDate ? new Date(args.purchaseDate).getTime() : null,
    //   purchasePrice: args.purchasePrice,
    //   warrantyEndDate: args.warrantyEndDate ? new Date(args.warrantyEndDate).getTime() : null,
    //   categoryId: args.categoryId,
    //   createdBy: ctx.user.id,
    // })

    // if (args.tagIds) {
    //   await Promise.all(
    //     args.tagIds.map(tagId =>
    //       tx.mutate.assetTag.insert({
    //         id: uuidv7(),
    //         organizationId: ctx.organization.id,
    //         assetId,
    //         tagId,
    //       })
    //     )
    //   )
    // }
  }),
}
