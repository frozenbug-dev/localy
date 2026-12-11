import type {Transaction} from '@rocicorp/zero'

import type {ProjectRole} from '../../db/tables/project-roles'
import {zql} from '../schema.gen'

/**
 * Where a translation was written from, which decides whether it counts as reviewed:
 * - `queue`: the translation queue, whose whole purpose is reviewing.
 * - `table`: the translations table.
 * - `integration`: MCP, the Tolgee API and other machine writes; a person still has to review those.
 */
export const translationSources = ['queue', 'table', 'integration'] as const
export type TranslationSource = (typeof translationSources)[number]

interface VerificationInput {
  source: TranslationSource
  /** The writer's project role; `workspace-admin` for workspace admins, `undefined` when unknown. */
  role: ProjectRole | 'workspace-admin' | undefined
  isBaseLanguage: boolean
  value: string | null
}

/**
 * Whether a translation is verified after this write. The base language is the developers' own text, so it's never
 * part of review. Translators can only write their assigned languages, so their table edits count as reviewed; anyone
 * else's table edit needs another look.
 */
export function verificationAfterWrite({source, role, isBaseLanguage, value}: VerificationInput) {
  if (isBaseLanguage || value === null) return false

  switch (source) {
    case 'queue':
      return true
    case 'table':
      return role === 'translator'
    case 'integration':
      return false
  }
}

interface TranslationWrite {
  tx: Transaction
  /** Used only when no row exists yet, e.g. on the client before the server's untranslated rows have synced. */
  id: string
  organizationId: string
  projectId: string
  keyId: string
  languageId: string
  /** `null` marks the key untranslated in this language. */
  value: string | null
  isVerified: boolean
}

/**
 * Sets the value of a key in a language. On the server the row usually exists already (database triggers create an
 * untranslated row per key and language), so it is updated; it's only inserted when it doesn't exist.
 */
export async function writeTranslation({tx, id, value, isVerified, ...row}: TranslationWrite) {
  const existing = await tx.run(zql.translation.where('keyId', row.keyId).where('languageId', row.languageId).one())

  if (existing) {
    if (existing.value === value && existing.isVerified === isVerified) return
    await tx.mutate.translation.update({id: existing.id, value, isVerified, updatedAt: Date.now()})
    return
  }

  await tx.mutate.translation.insert({id, ...row, value, isVerified})
}
