import * as z from 'zod'

import {describeLocale} from '../../db/tables/locales'
import {NamespaceName} from '../../zero/mutators/namespace.mutators'
import {KeyName} from '../../zero/mutators/translation-key.mutators'
import {parseTolgeePath} from '../publishing/path-presets'
import type {ImportFile} from './collect-files'

/** Same limit as the translation mutators. */
const MAX_VALUE_LENGTH = 10_000

export interface ImportEntry {
  languageCode: string
  /** Null for the default namespace. */
  namespaceName: string | null
  keyName: string
  value: string
}

export const ImportError = z.object({
  file: z.string(),
  key: z.string().optional(),
  reason: z.string(),
})

export type ImportError = z.infer<typeof ImportError>

interface ParsedFiles {
  entries: ImportEntry[]
  errors: ImportError[]
}

/** Reads every file; invalid files and keys are reported and skipped, so the rest still imports. */
export function parseTranslationFiles(files: ImportFile[]): ParsedFiles {
  const parsed: ParsedFiles = {entries: [], errors: []}

  for (const file of files) {
    const location = parseFileLocation(file.path)
    if ('reason' in location) {
      parsed.errors.push({file: file.path, reason: location.reason})
      continue
    }

    const json = parseJsonObject(file.content)
    if (!json) {
      parsed.errors.push({file: file.path, reason: 'The file is not a JSON object.'})
      continue
    }

    for (const translation of flattenTranslations(json)) {
      const reason = 'reason' in translation ? translation.reason : invalidTranslationReason(translation)
      if (reason) {
        parsed.errors.push({file: file.path, key: translation.keyName, reason})
      } else if ('value' in translation && translation.value !== '') {
        // Empty values (and nulls) mean untranslated, as when clearing a cell.
        parsed.entries.push({...location, ...translation})
      }
    }
  }

  return parsed
}

/** The language and namespace of a file from its path: `en.json` or `common/en.json`. */
export function parseFileLocation(
  path: string
): {languageCode: string; namespaceName: string | null} | {reason: string} {
  const file = parseTolgeePath(path)
  if (!file) return {reason: 'Expected <language>.json or <namespace>/<language>.json.'}

  const locale = describeLocale(file.languageCode)
  if (!locale) return {reason: `"${file.languageCode}" is not a language code, e.g. en or de-AT.`}

  if (file.namespaceName !== null) {
    const namespace = NamespaceName.safeParse(file.namespaceName)
    if (!namespace.success) return {reason: `Invalid namespace "${file.namespaceName}": ${firstIssue(namespace.error)}`}
  }

  return {languageCode: locale.code, namespaceName: file.namespaceName}
}

type FlatTranslation = {keyName: string; value: string} | {keyName: string; reason: string}

/** Nested objects become dotted keys: `{"home": {"title": "Hi"}}` → `home.title`. */
export function flattenTranslations(json: Record<string, unknown>, prefix = ''): FlatTranslation[] {
  return Object.entries(json).flatMap(([name, value]): FlatTranslation[] => {
    const keyName = prefix + name
    if (typeof value === 'string') return [{keyName, value}]
    // Tolgee and other tools export untranslated keys as null; treat them like empty values.
    if (value === null) return [{keyName, value: ''}]
    if (typeof value === 'number' || typeof value === 'boolean') return [{keyName, value: String(value)}]
    if (isPlainObject(value)) return flattenTranslations(value, `${keyName}.`)
    return [{keyName, reason: 'Values must be text, null or nested objects.'}]
  })
}

function invalidTranslationReason({keyName, value}: {keyName: string; value: string}) {
  const key = KeyName.safeParse(keyName)
  if (!key.success) return firstIssue(key.error)
  if (value.length > MAX_VALUE_LENGTH) return `The value is longer than ${MAX_VALUE_LENGTH} characters.`
  return null
}

function parseJsonObject(content: string) {
  try {
    const json: unknown = JSON.parse(content.replace(/^﻿/, ''))
    return isPlainObject(json) ? json : null
  } catch {
    return null
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Invalid value.'
}
