import type {Language, ProjectRole} from 'server/zero/schema'

interface DefaultLanguagesInput {
  languages: readonly Language[]
  role: ProjectRole | undefined
  assignedLanguageIds: readonly string[]
}

/**
 * The language columns shown without a `?langs=` filter: translators see the base language (the
 * source text) and the languages assigned to them; everyone else, and unassigned translators, see all.
 */
export function defaultLanguages({languages, role, assignedLanguageIds}: DefaultLanguagesInput) {
  if (role !== 'translator' || assignedLanguageIds.length === 0) return languages
  return languages.filter(language => language.isBase || assignedLanguageIds.includes(language.id))
}

/** The languages the translation queue lists by default: the same as the grid's, minus the base language (the source). */
export function defaultQueueLanguages(input: DefaultLanguagesInput) {
  return defaultLanguages(input).filter(language => !language.isBase)
}
