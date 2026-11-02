import {defineQueries} from '@rocicorp/zero'

import {commentQueries} from './queries/comment.queries'
import {memberQueries, type MemberStart} from './queries/member.queries'
import {namespaceQueries} from './queries/namespace.queries'
import {projectMemberQueries} from './queries/project-member.queries'
import {projectQueries} from './queries/project.queries'
import {publishTargetQueries} from './queries/publish-target.queries'
import {NamespaceFilter, translationKeyQueries, type KeyStart} from './queries/translation-key.queries'
import {translationQueries} from './queries/translation.queries'

export const queries = defineQueries({
  memberQueries,
  projectQueries,
  translationKeyQueries,
  translationQueries,
  namespaceQueries,
  projectMemberQueries,
  publishTargetQueries,
  commentQueries,
})

export type {MemberStart, KeyStart}
export {NamespaceFilter}
