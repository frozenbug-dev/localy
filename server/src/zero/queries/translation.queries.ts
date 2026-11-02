import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {isOrganizationAdmin, visibleProjectFilter} from '../util/project-access'
import {openThreadsIn} from './comment.queries'

const ListUntranslatedParams = z.object({
  projectId: z.uuid(),
  languageIds: z.array(z.uuid()).min(1),
  /** The key's text in this language comes along, as the source to translate from. */
  baseLanguageId: z.uuid(),
  /** Grows as the queue is scrolled; applied rows leave the result, so the window keeps refilling. */
  limit: z.number().min(1).max(1000).optional(),
})

export const translationQueries = {
  /** Untranslated rows (null values) of a project in `languageIds`, oldest keys first, with their key. */
  listUntranslated: defineQuery(ListUntranslatedParams, ({args, ctx}) => {
    assertIsUser(ctx)

    return zql.translation
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .where('languageId', 'IN', args.languageIds)
      .where('value', 'IS', null)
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

  /** Any one untranslated row the user may fill in: every non-base language for maintainers, assigned ones for translators. */
  firstTranslatable: defineQuery(({ctx}) => {
    assertIsUser(ctx)

    const untranslated = zql.translation
      .where('organizationId', ctx.organization.id)
      .where('value', 'IS', null)
      .whereExists('language', language => language.where('isBase', false))
    if (isOrganizationAdmin(ctx)) return untranslated.one()

    return untranslated
      .where(({or, exists}) =>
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
      .one()
  }),
}
