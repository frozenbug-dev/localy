import {asc, eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {language, namespace, translation, translationKey} from '../../db/schema'
import type {PublishPathPreset} from '../../db/tables/publish-presets'
import {pathPresets, type TranslationFile} from './path-presets'

export interface TranslationRow extends TranslationFile {
  keyName: string
  value: string
}

/** Path → JSON content of every translation file of a project. Untranslated keys are left out. */
export async function buildProjectFiles(projectId: string, preset: PublishPathPreset) {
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
    .where(eq(translation.projectId, projectId))
    .orderBy(asc(translationKey.name))

  return groupIntoFiles(rows, preset)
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
