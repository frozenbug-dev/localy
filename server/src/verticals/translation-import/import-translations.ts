import {and, eq, isNotNull, sql} from 'drizzle-orm'
import prettyBytes from 'pretty-bytes'
import * as z from 'zod'

import {db} from '../../db/client'
import {language, namespace, translation, translationKey} from '../../db/schema'
import {languageFieldsFor} from '../../db/tables/locales'
import {requestProjectPublish} from '../../jobs/publish-project.job'
import {errors} from '../../lib/errors/catalog'
import type {UserAuthContext} from '../../zero/schema'
import {requireProjectRole} from '../zero/require-project-role'
import {collectImportFiles, type ImportUpload} from './collect-files'
import {ImportError, parseTranslationFiles, type ImportEntry} from './parse-files'

export const MAX_UPLOAD_SIZE = 20 * 10 ** 6
export const MAX_ENTRIES = 50_000
/** Rows per insert statement, well below Postgres' bind parameter limit. */
const INSERT_CHUNK_SIZE = 1_000

export const ImportTranslationsResult = z.object({
  languagesCreated: z.number(),
  namespacesCreated: z.number(),
  keysCreated: z.number(),
  translationsCreated: z.number(),
  translationsUpdated: z.number(),
  translationsUnchanged: z.number(),
  errors: z.array(ImportError),
})

export type ImportTranslationsResult = z.infer<typeof ImportTranslationsResult>

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

interface ImportScope {
  tx: Transaction
  organizationId: string
  projectId: string
}

/**
 * Imports JSON translation files (the layout the CDN export writes). Missing languages, namespaces and keys are
 * created, and imported values overwrite existing translations.
 */
export async function importTranslations(
  ctx: UserAuthContext,
  {projectId, uploads}: {projectId: string; uploads: ImportUpload[]}
): Promise<ImportTranslationsResult> {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})
  assertUploadSize(uploads)

  const files = await collectImportFiles(uploads)
  if (files.length === 0) throw errors.INVALID_IMPORT({message: 'No JSON translation files were found.'})

  const {entries, errors: parseErrors} = parseTranslationFiles(files)
  if (entries.length > MAX_ENTRIES) {
    throw errors.INVALID_IMPORT({message: `Import at most ${MAX_ENTRIES} translations at once.`})
  }

  const result = await db.transaction(tx =>
    writeEntries({tx, organizationId: ctx.organization.id, projectId}, withoutDuplicates(entries))
  )
  if (entries.length > 0) await requestProjectPublish(projectId)

  return {...result, errors: parseErrors}
}

function assertUploadSize(uploads: ImportUpload[]) {
  const size = uploads.reduce((total, upload) => total + upload.file.size, 0)
  if (size > MAX_UPLOAD_SIZE) {
    throw errors.INVALID_IMPORT({message: `The files are too large. Maximum size is ${prettyBytes(MAX_UPLOAD_SIZE)}.`})
  }
}

/** The same key can appear twice (`"a.b"` and `{"a": {"b"}}`); the last value wins, as in a JSON object. */
function withoutDuplicates(entries: ImportEntry[]) {
  const byIdentity = new Map(entries.map(entry => [entryIdentity(entry), entry]))
  return [...byIdentity.values()]
}

function entryIdentity({languageCode, namespaceName, keyName}: ImportEntry) {
  return JSON.stringify([languageCode, namespaceName, keyName])
}

async function writeEntries(scope: ImportScope, entries: ImportEntry[]) {
  const languages = await ensureLanguages(scope, unique(entries.map(entry => entry.languageCode)))
  const namespaces = await ensureNamespaces(scope, unique(entries.flatMap(entry => entry.namespaceName ?? [])))
  const keys = await ensureKeys(
    scope,
    entries.map(entry => ({namespaceId: namespaceIdOf(namespaces.ids, entry), name: entry.keyName}))
  )

  const translations = await upsertTranslations(
    scope,
    entries.map(entry => ({
      keyId: keys.ids.get(keyIdentity({namespaceId: namespaceIdOf(namespaces.ids, entry), name: entry.keyName}))!,
      languageId: languages.ids.get(entry.languageCode)!,
      value: entry.value,
    }))
  )

  return {
    languagesCreated: languages.created,
    namespacesCreated: namespaces.created,
    keysCreated: keys.created,
    ...translations,
  }
}

async function ensureLanguages({tx, organizationId, projectId}: ImportScope, codes: string[]) {
  const existing = await tx
    .select({id: language.id, code: language.code})
    .from(language)
    .where(eq(language.projectId, projectId))
  const ids = new Map(existing.map(row => [row.code, row.id]))

  const missing = codes.filter(code => !ids.has(code))
  if (missing.length > 0) {
    const created = await tx
      .insert(language)
      .values(missing.map(code => ({organizationId, projectId, isBase: false, ...languageFieldsFor(code)})))
      .returning({id: language.id, code: language.code})
    for (const row of created) ids.set(row.code, row.id)
  }

  return {ids, created: missing.length}
}

async function ensureNamespaces({tx, organizationId, projectId}: ImportScope, names: string[]) {
  const existing = await tx
    .select({id: namespace.id, name: namespace.name})
    .from(namespace)
    .where(eq(namespace.projectId, projectId))
  const ids = new Map(existing.map(row => [row.name, row.id]))

  const missing = names.filter(name => !ids.has(name))
  if (missing.length > 0) {
    const created = await tx
      .insert(namespace)
      .values(missing.map(name => ({organizationId, projectId, name})))
      .returning({id: namespace.id, name: namespace.name})
    for (const row of created) ids.set(row.name, row.id)
  }

  return {ids, created: missing.length}
}

function namespaceIdOf(namespaceIds: Map<string, string>, entry: ImportEntry) {
  return entry.namespaceName === null ? null : namespaceIds.get(entry.namespaceName)!
}

interface KeyReference {
  namespaceId: string | null
  name: string
}

function keyIdentity({namespaceId, name}: KeyReference) {
  return JSON.stringify([namespaceId, name])
}

async function ensureKeys({tx, organizationId, projectId}: ImportScope, references: KeyReference[]) {
  const existing = await tx
    .select({id: translationKey.id, namespaceId: translationKey.namespaceId, name: translationKey.name})
    .from(translationKey)
    .where(eq(translationKey.projectId, projectId))
  const ids = new Map(existing.map(row => [keyIdentity(row), row.id]))

  const missing = uniqueBy(
    references.filter(reference => !ids.has(keyIdentity(reference))),
    keyIdentity
  )
  for (const batch of chunk(missing, INSERT_CHUNK_SIZE)) {
    const created = await tx
      .insert(translationKey)
      .values(batch.map(reference => ({organizationId, projectId, ...reference})))
      .returning({id: translationKey.id, namespaceId: translationKey.namespaceId, name: translationKey.name})
    for (const row of created) ids.set(keyIdentity(row), row.id)
  }

  return {ids, created: missing.length}
}

interface TranslationValue {
  keyId: string
  languageId: string
  value: string
}

/** Inserts new translations and overwrites changed ones; identical values are left alone. */
async function upsertTranslations({tx, organizationId, projectId}: ImportScope, values: TranslationValue[]) {
  const existing = await tx
    .select({keyId: translation.keyId, languageId: translation.languageId, value: translation.value})
    .from(translation)
    // Untranslated rows (null values) count as missing: filling them in creates a translation.
    .where(and(eq(translation.projectId, projectId), isNotNull(translation.value)))
  const existingValues = new Map(existing.map(row => [translationIdentity(row), row.value]))

  const changed = values.filter(value => existingValues.get(translationIdentity(value)) !== value.value)
  const updated = changed.filter(value => existingValues.has(translationIdentity(value))).length

  for (const batch of chunk(changed, INSERT_CHUNK_SIZE)) {
    await tx
      .insert(translation)
      .values(batch.map(value => ({organizationId, projectId, ...value})))
      .onConflictDoUpdate({
        target: [translation.keyId, translation.languageId],
        // Imported values still need a person's review, like every other machine write.
        set: {value: sql`excluded.value`, isVerified: false, updatedAt: new Date()},
      })
  }

  return {
    translationsCreated: changed.length - updated,
    translationsUpdated: updated,
    translationsUnchanged: values.length - changed.length,
  }
}

function translationIdentity({keyId, languageId}: {keyId: string; languageId: string}) {
  return `${keyId}/${languageId}`
}

function unique<T>(values: T[]) {
  return [...new Set(values)]
}

function uniqueBy<T>(values: T[], identity: (value: T) => string) {
  return [...new Map(values.map(value => [identity(value), value])).values()]
}

function chunk<T>(values: T[], size: number) {
  const chunks: T[][] = []
  for (let index = 0; index < values.length; index += size) chunks.push(values.slice(index, index + size))
  return chunks
}
