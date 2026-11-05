import type {ApiKeyPrincipal} from '../api-keys'
import {toKeyWithTranslationsModel, toLanguageModel, toPermissionsModel} from './models'
import {
  findKey,
  findNamespaceId,
  listKeyTranslations,
  listNamespaceTranslations,
  listProjectLanguages,
  pickLanguages,
} from './project-data'

export async function describePermissions(principal: ApiKeyPrincipal) {
  const languages = await listProjectLanguages(principal.project.id)
  return toPermissionsModel({principal, languages})
}

export async function listLanguages(principal: ApiKeyPrincipal) {
  const languages = await listProjectLanguages(principal.project.id)
  return {_embedded: {languages: languages.map(toLanguageModel)}}
}

interface TranslationsExport {
  languageCodes: string[]
  namespaceName: string | undefined
}

/**
 * The flat `{key: message}` map of a namespace per language, which the SDK loads while in-context editing is on.
 * Every requested language the project has gets an entry, even without translations, so the SDK doesn't treat it as
 * missing. Tag filters are ignored: Localy has no tags.
 */
export async function exportTranslations(
  principal: ApiKeyPrincipal,
  {languageCodes, namespaceName}: TranslationsExport
) {
  const projectId = principal.project.id
  const languages = pickLanguages(await listProjectLanguages(projectId), languageCodes)
  const messagesByLanguageId = new Map(
    languages.map(projectLanguage => [projectLanguage.id, {} as Record<string, string>])
  )

  const namespaceId = await findNamespaceId({projectId, name: namespaceName})
  if (namespaceId !== undefined) {
    const rows = await listNamespaceTranslations({
      projectId,
      namespaceId,
      languageIds: [...messagesByLanguageId.keys()],
    })
    for (const row of rows) messagesByLanguageId.get(row.languageId)![row.keyName] = row.value!
  }

  return Object.fromEntries(
    languages.map(projectLanguage => [projectLanguage.code, messagesByLanguageId.get(projectLanguage.id)!])
  )
}

interface KeySearch {
  keyName: string
  namespaceName: string | undefined
  languageCodes: string[]
}

/** The one key the in-context editor opened, in the languages it shows; no keys when it doesn't exist yet. */
export async function findKeyWithTranslations(principal: ApiKeyPrincipal, search: KeySearch) {
  const projectId = principal.project.id
  const languages = pickLanguages(await listProjectLanguages(projectId), search.languageCodes)
  const selectedLanguages = languages.map(toLanguageModel)

  const namespaceId = await findNamespaceId({projectId, name: search.namespaceName})
  const key = namespaceId === undefined ? undefined : await findKey({projectId, namespaceId, name: search.keyName})
  if (!key) return {_embedded: {keys: []}, selectedLanguages}

  const translations = await listKeyTranslations({
    keyId: key.id,
    languageIds: languages.map(projectLanguage => projectLanguage.id),
  })
  const keyModel = toKeyWithTranslationsModel({
    key,
    namespaceName: search.namespaceName || null,
    languages,
    translations,
  })
  return {_embedded: {keys: [keyModel]}, selectedLanguages}
}
