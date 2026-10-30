import {defineQueries} from '@rocicorp/zero'

import {assetQueries} from './queries/asset.queries'
import {memberQueries, type MemberStart} from './queries/member.queries'
import {namespaceQueries} from './queries/namespace.queries'
import {projectMemberQueries} from './queries/project-member.queries'
import {projectQueries} from './queries/project.queries'
import {NamespaceFilter, translationKeyQueries, type KeyStart} from './queries/translation-key.queries'

export const queries = defineQueries({
  assetQueries,
  memberQueries,
  projectQueries,
  translationKeyQueries,
  namespaceQueries,
  projectMemberQueries,
})

export type {MemberStart, KeyStart}
export {NamespaceFilter}
