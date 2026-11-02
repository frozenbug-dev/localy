import {and, asc, eq, gt, isNotNull, isNull, notExists, or, type SQL} from 'drizzle-orm'
import {alias} from 'drizzle-orm/pg-core'

import {db} from '../../db/client'
import {namespace, translation, translationKey} from '../../db/schema'
import type {KeyPosition} from './pagination'

interface MissingTranslationsFilter {
  projectId: string
  languageId: string
  /** Source text shown next to each key, so it can be translated without another lookup. */
  baseLanguageId: string
  /** A namespace id, `null` for the default namespace, or omitted for every namespace. */
  namespaceId?: string | null
  after?: KeyPosition
  limit: number
}

const baseTranslation = alias(translation, 'base_translation')

/** Keys with no translation (no row, or a null value) in a language, by name. The caller checks the user can see the project. */
export async function listMissingTranslations(filter: MissingTranslationsFilter) {
  return db
    .select({
      id: translationKey.id,
      name: translationKey.name,
      description: translationKey.description,
      namespace: namespace.name,
      baseText: baseTranslation.value,
    })
    .from(translationKey)
    .leftJoin(namespace, eq(namespace.id, translationKey.namespaceId))
    .leftJoin(
      baseTranslation,
      and(eq(baseTranslation.keyId, translationKey.id), eq(baseTranslation.languageId, filter.baseLanguageId))
    )
    .where(
      and(
        eq(translationKey.projectId, filter.projectId),
        notExists(
          db
            .select({id: translation.id})
            .from(translation)
            .where(
              and(
                eq(translation.keyId, translationKey.id),
                eq(translation.languageId, filter.languageId),
                isNotNull(translation.value)
              )
            )
        ),
        ...namespaceCondition(filter.namespaceId),
        ...afterCondition(filter.after)
      )
    )
    .orderBy(asc(translationKey.name), asc(translationKey.id))
    .limit(filter.limit)
}

function namespaceCondition(namespaceId: string | null | undefined): SQL[] {
  if (namespaceId === undefined) return []
  return [namespaceId === null ? isNull(translationKey.namespaceId) : eq(translationKey.namespaceId, namespaceId)]
}

function afterCondition(after: KeyPosition | undefined): SQL[] {
  if (!after) return []
  return [
    or(gt(translationKey.name, after.name), and(eq(translationKey.name, after.name), gt(translationKey.id, after.id)))!,
  ]
}
