import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import type {UserAuthContext} from '../schema'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {isOrganizationAdmin, visibleProjectFilter} from '../util/project-access'
import {openThreadsIn} from './comment.queries'

const ListUnverifiedParams = z.object({
  projectId: z.uuid(),
  languageIds: z.array(z.uuid()).min(1),
  /** The key's text in this language comes along, as the source to translate from. */
  baseLanguageId: z.uuid(),
  /** Grows as the queue is scrolled; applied rows leave the result, so the window keeps refilling. */
  limit: z.number().min(1).max(1000).optional(),
})

export const translationQueries = {
  /** Unverified rows (including untranslated ones) of a project in `languageIds`, oldest keys first, with their key. */
  listUnverified: defineQuery(ListUnverifiedParams, ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.translation
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .where('languageId', 'IN', args.languageIds)
      .where('isVerified', false)
      .whereExists('language', language => language.where('isBase', false))
      .orderBy('keyId', 'asc')
      .orderBy('languageId', 'asc')
      .limit(args.limit ?? 50)
      .related('key', key =>
        key
          .related('namespace')
          .related('translations', translations => translations.where('languageId', args.baseLanguageId))
          .related('commentThreads', openThreadsIn(args.languageIds))
      )
  }),

  /** Any one translation the user may review, for the sidebar's queue indicator. */
  firstReviewable: defineQuery(({ctx}) => {
    assertIsUser(ctx)
    return reviewableTranslations(ctx).one()
  }),

  /** Non-base translations with a value, per visible project (`{projectId, count}` rows), for progress bars. */
  countTranslatedByProject: defineQuery(({ctx}) => {
    assertIsUser(ctx)
    return targetTranslationsOfVisibleProjects(ctx).where('value', 'IS NOT', null).groupBy('projectId').count()
  }),

  /** Verified translations per visible project (`{projectId, count}` rows), for progress bars. */
  countVerifiedByProject: defineQuery(({ctx}) => {
    assertIsUser(ctx)
    return targetTranslationsOfVisibleProjects(ctx).where('isVerified', true).groupBy('projectId').count()
  }),

  /** How many translations the user may review, per project (`{projectId, count}` rows; projects without any are left out). */
  countReviewableByProject: defineQuery(({ctx}) => {
    assertIsUser(ctx)
    return reviewableTranslations(ctx).groupBy('projectId').count()
  }),
}

/** Translations in the non-base languages of the projects the user can see: what progress is measured over. */
function targetTranslationsOfVisibleProjects(ctx: UserAuthContext) {
  return zql.translation
    .where('organizationId', ctx.organization.id)
    .whereExists('project', visibleProjectFilter(ctx))
    .whereExists('language', language => language.where('isBase', false))
}

/**
 * Unverified translations in languages the user may edit, which is what the queue shows them: every non-base language
 * for workspace admins and maintainers, the assigned ones for translators.
 */
function reviewableTranslations(ctx: UserAuthContext) {
  const unverified = zql.translation
    .where('organizationId', ctx.organization.id)
    .where('isVerified', false)
    .whereExists('language', language => language.where('isBase', false))
  if (isOrganizationAdmin(ctx)) return unverified

  return unverified.where(({or, exists}) =>
    or(
      exists('project', project =>
        project.whereExists('members', member => member.where('userId', ctx.user.id).where('role', 'maintainer'))
      ),
      exists('language', language =>
        language.whereExists('memberAssignments', assignment =>
          assignment.whereExists('projectMember', member =>
            member.where('userId', ctx.user.id).where('role', 'translator')
          )
        )
      )
    )
  )
}
