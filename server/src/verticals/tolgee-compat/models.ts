import type {ApiKeyPrincipal} from '../api-keys'
import type {ProjectLanguage} from './project-data'

// Response shapes of the Tolgee REST API (`/v2`), limited to the fields the Tolgee JS SDK reads. Tolgee's ids are
// numbers; the SDK only passes them back in URLs and compares them, so Localy's UUIDs work in their place.

export function toLanguageModel(projectLanguage: ProjectLanguage) {
  return {
    id: projectLanguage.id,
    tag: projectLanguage.code,
    name: projectLanguage.name,
    originalName: projectLanguage.name,
    base: projectLanguage.isBase,
  }
}

/**
 * Tolgee scopes for the key's user. Tags, plurals, character limits, screenshots, translation states and
 * suggestions have no Localy equivalent, so the scopes that show them in the editor (`keys.edit`,
 * `screenshots.*`, `translations.state-edit`, `translations.suggest`) are never granted.
 */
export function toPermissionsModel({principal, languages}: {principal: ApiKeyPrincipal; languages: ProjectLanguage[]}) {
  const scopes = scopesOf(principal)
  const baseLanguage = languages.find(projectLanguage => projectLanguage.isBase)

  return {
    projectId: principal.project.id,
    userId: principal.userId,
    scopes,
    // A key carries all of its user's access, so the account can't do more than the key.
    userScopes: scopes,
    translateLanguageIds: limitedLanguageIds(principal),
    suggestionsMode: 'DISABLED',
    translationProtection: 'NONE',
    project: {
      id: principal.project.id,
      name: principal.project.name,
      slug: principal.project.slug,
      // Localy stores ICU messages, so the editor may show placeholders and plurals.
      icuPlaceholders: true,
      baseLanguage: baseLanguage && toLanguageModel(baseLanguage),
    },
  }
}

interface KeyWithTranslations {
  key: {id: string; name: string; namespaceId: string | null; description: string | null; createdAt: Date}
  namespaceName: string | null
  languages: ProjectLanguage[]
  translations: {id: string; languageId: string; value: string | null; isVerified: boolean}[]
}

export function toKeyWithTranslationsModel({key, namespaceName, languages, translations}: KeyWithTranslations) {
  const translationsByLanguageId = new Map(translations.map(row => [row.languageId, row]))

  return {
    keyId: key.id,
    keyName: key.name,
    keyNamespace: namespaceName ?? undefined,
    keyNamespaceId: key.namespaceId ?? undefined,
    keyDescription: key.description ?? undefined,
    keyIsPlural: false,
    keyTags: [],
    screenshotCount: 0,
    screenshots: [],
    contextPresent: false,
    createdAt: key.createdAt.getTime(),
    translations: Object.fromEntries(
      languages.map(projectLanguage => [
        projectLanguage.code,
        toTranslationViewModel(translationsByLanguageId.get(projectLanguage.id)),
      ])
    ),
  }
}

function toTranslationViewModel(row: {id: string; value: string | null; isVerified: boolean} | undefined) {
  return {
    id: row?.id,
    text: row?.value ?? undefined,
    state: translationState(row),
    auto: false,
    outdated: false,
    fromTranslationMemory: false,
    commentCount: 0,
    unresolvedCommentCount: 0,
    activeSuggestionCount: 0,
    totalSuggestionCount: 0,
    qaIssueCount: 0,
    qaChecksStale: false,
  }
}

function scopesOf(principal: ApiKeyPrincipal) {
  const scopes = ['translations.view', 'keys.view']
  if (canTranslateAnyLanguage(principal)) scopes.push('translations.edit')
  if (principal.role === 'maintainer') scopes.push('keys.create')
  return scopes
}

function canTranslateAnyLanguage({translatableLanguageIds}: ApiKeyPrincipal) {
  return translatableLanguageIds === 'all' || translatableLanguageIds.length > 0
}

/** Tolgee reads an empty or missing list as "every language", so viewers rely on not having `translations.edit`. */
function limitedLanguageIds({translatableLanguageIds}: ApiKeyPrincipal) {
  return translatableLanguageIds === 'all' || translatableLanguageIds.length === 0
    ? undefined
    : [...translatableLanguageIds]
}

/** Tolgee's review states: a verified translation is what Tolgee calls reviewed. */
function translationState(row: {value: string | null; isVerified: boolean} | undefined) {
  if (!row?.value) return 'UNTRANSLATED'
  return row.isVerified ? 'REVIEWED' : 'TRANSLATED'
}
