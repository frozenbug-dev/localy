import {defineQueries} from '@rocicorp/zero'

import {assetQueries} from './queries/asset.queries'
import {memberQueries, type MemberStart} from './queries/member.queries'

export const queries = defineQueries({
  assetQueries,
  memberQueries,
})

export type {MemberStart}
