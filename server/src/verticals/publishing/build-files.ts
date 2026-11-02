import {and, asc, eq, isNotNull, isNull, type SQL} from 'drizzle-orm'

import {db} from '../../db/client'
import {language, namespace, translation, translationKey} from '../../db/schema'
import type {PublishPathPreset} from '../../db/tables/publish-presets'
import {pathPresets, type TranslationFile} from './path-presets'

export interface TranslationRow extends TranslationFile {
  keyName: string
  value: string
}

export interface ProjectFileOptions {
  preset: PublishPathPreset
  languageCode?: string
  /** A namespace name, `null` for the default namespace, or omitted for every namespace. */
  namespaceName?: string | null
}

/** Path → JSON content of every translation file of a project. Untranslated keys are left out. */
export async function buildProjectFiles(projectId: string, {preset, ...filters}: ProjectFileOptions) {
  const rows = await db
    .select({
      languageCode: language.code,
      namespaceName: namespace.name,
      keyName: translationKey.name,
      value: translation.value,
    })
    .from(translation)
    .innerJoin(translationKey, eq(translation.keyId, translationKey.id))
    .innerJoin(language, eq(translation.languageId, language.id))
    .leftJoin(namespace, eq(translationKey.namespaceId, namespace.id))
    .where(and(eq(translation.projectId, projectId), isNotNull(translation.value), ...fileFilterConditions(filters)))
    .orderBy(asc(translationKey.name))

  return groupIntoFiles(rows.filter(isTranslated), preset)
}

/** Narrows the type after the `isNotNull` filter in SQL, which drizzle can't infer. */
function isTranslated<Row extends {value: string | null}>(row: Row): row is Row & {value: string} {
  return row.value !== null
}

function fileFilterConditions({languageCode, namespaceName}: Omit<ProjectFileOptions, 'preset'>) {
  const conditions: SQL[] = []
  if (languageCode) conditions.push(eq(language.code, languageCode))
  if (namespaceName === null) conditions.push(isNull(translationKey.namespaceId))
  else if (namespaceName) conditions.push(eq(namespace.name, namespaceName))
  return conditions
}

/** Groups rows (sorted by key name) into one flat `{key: value}` JSON file per language and namespace. */
export function groupIntoFiles(rows: TranslationRow[], preset: PublishPathPreset) {
  const filePath = pathPresets[preset]
  const entriesByPath = new Map<string, Record<string, string>>()

  for (const row of rows) {
    const path = filePath(row)
    const entries = entriesByPath.get(path) ?? {}
    entries[row.keyName] = row.value
    entriesByPath.set(path, entries)
  }

  return new Map([...entriesByPath].map(([path, entries]) => [path, JSON.stringify(entries)]))
}
