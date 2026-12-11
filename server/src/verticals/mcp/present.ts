import type {ProjectWithRelations} from '../../zero/schema'
import {namespaceNameOf} from './resolve'

interface KeyWithTranslations {
  name: string
  namespaceId: string | null
  description: string | null
  /** Zero types `isVerified` as nullable, since the column has a database default. */
  translations: readonly {languageId: string; value: string | null; isVerified: boolean | null}[]
}

/**
 * A key as tools return it: names instead of ids, translations by language code, and the languages whose translation
 * no person has reviewed yet. The base language is the developers' own text, so it's never listed as unverified.
 */
export function presentKey(project: ProjectWithRelations, key: KeyWithTranslations) {
  const languageById = new Map(project.languages.map(language => [language.id, language]))
  const translated = key.translations.flatMap(translation => {
    const language = languageById.get(translation.languageId)
    return language && translation.value !== null ? [{language, ...translation, value: translation.value}] : []
  })

  return {
    name: key.name,
    namespace: namespaceNameOf(project, key.namespaceId),
    description: key.description,
    translations: Object.fromEntries(translated.map(({language, value}) => [language.code, value])),
    unverified: translated
      .filter(({language, isVerified}) => !language.isBase && !isVerified)
      .map(({language}) => language.code),
  }
}
