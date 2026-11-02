import type {Transaction} from '@rocicorp/zero'

import {zql} from '../schema.gen'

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
}

/**
 * Sets the value of a key in a language. On the server the row usually exists already (database triggers create an
 * untranslated row per key and language), so it is updated; it's only inserted when it doesn't exist.
 */
export async function writeTranslation({tx, id, value, ...row}: TranslationWrite) {
  const existing = await tx.run(zql.translation.where('keyId', row.keyId).where('languageId', row.languageId).one())

  if (existing) {
    if (existing.value === value) return
    await tx.mutate.translation.update({id: existing.id, value, updatedAt: Date.now()})
    return
  }

  await tx.mutate.translation.insert({id, ...row, value})
}
