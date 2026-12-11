import {and, asc, desc, eq, inArray, isNotNull, isNull} from 'drizzle-orm'

import {db} from '../../db/client'
import {language, namespace, translation, translationKey} from '../../db/tables/projects'

export type ProjectLanguage = Awaited<ReturnType<typeof listProjectLanguages>>[number]

/** The project's languages, base language first. */
export async function listProjectLanguages(projectId: string) {
  return db
    .select({id: language.id, code: language.code, name: language.name, isBase: language.isBase})
    .from(language)
    .where(eq(language.projectId, projectId))
    .orderBy(desc(language.isBase), asc(language.code))
}

/** The languages with the given codes, in project order; codes the project doesn't have are left out. */
export function pickLanguages(languages: ProjectLanguage[], codes: readonly string[]) {
  if (codes.length === 0) return languages
  return languages.filter(projectLanguage => codes.includes(projectLanguage.code))
}

/**
 * Tolgee names namespaces in requests; an empty or missing name means the default namespace (Localy's `null`).
 * Returns `undefined` when the project has no namespace of that name.
 */
export async function findNamespaceId({projectId, name}: {projectId: string; name: string | undefined}) {
  if (!name) return null

  const [row] = await db
    .select({id: namespace.id})
    .from(namespace)
    .where(and(eq(namespace.projectId, projectId), eq(namespace.name, name)))
  return row?.id
}

interface KeyLookup {
  projectId: string
  namespaceId: string | null
  name: string
}

export async function findKey({projectId, namespaceId, name}: KeyLookup) {
  const [row] = await db
    .select()
    .from(translationKey)
    .where(and(eq(translationKey.projectId, projectId), inNamespace(namespaceId), eq(translationKey.name, name)))
  return row
}

export async function findProjectKey({projectId, keyId}: {projectId: string; keyId: string}) {
  const [row] = await db
    .select({key: translationKey, namespaceName: namespace.name})
    .from(translationKey)
    .leftJoin(namespace, eq(namespace.id, translationKey.namespaceId))
    .where(and(eq(translationKey.projectId, projectId), eq(translationKey.id, keyId)))
  return row
}

/** The key's translation rows in the given languages, untranslated ones included (their value is null). */
export async function listKeyTranslations({keyId, languageIds}: {keyId: string; languageIds: string[]}) {
  if (languageIds.length === 0) return []

  return db
    .select({
      id: translation.id,
      languageId: translation.languageId,
      value: translation.value,
      isVerified: translation.isVerified,
    })
    .from(translation)
    .where(and(eq(translation.keyId, keyId), inArray(translation.languageId, languageIds)))
}

interface NamespaceTranslations {
  projectId: string
  namespaceId: string | null
  languageIds: string[]
}

/** Every translated value of a namespace in the given languages. */
export async function listNamespaceTranslations({projectId, namespaceId, languageIds}: NamespaceTranslations) {
  if (languageIds.length === 0) return []

  return db
    .select({keyName: translationKey.name, languageId: translation.languageId, value: translation.value})
    .from(translation)
    .innerJoin(translationKey, eq(translationKey.id, translation.keyId))
    .where(
      and(
        eq(translation.projectId, projectId),
        inArray(translation.languageId, languageIds),
        inNamespace(namespaceId),
        isNotNull(translation.value)
      )
    )
}

function inNamespace(namespaceId: string | null) {
  return namespaceId === null ? isNull(translationKey.namespaceId) : eq(translationKey.namespaceId, namespaceId)
}
