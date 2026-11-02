import type {ProjectWithRelations} from '../../zero/schema'
import {namespaceNameOf} from './resolve'

interface KeyWithTranslations {
  name: string
  namespaceId: string | null
  description: string | null
  translations: readonly {languageId: string; value: string | null}[]
}

/** A key as tools return it: names instead of ids, translations by language code. */
export function presentKey(project: ProjectWithRelations, key: KeyWithTranslations) {
  const codeById = new Map(project.languages.map(language => [language.id, language.code]))
  return {
    name: key.name,
    namespace: namespaceNameOf(project, key.namespaceId),
    description: key.description,
    translations: Object.fromEntries(
      key.translations.flatMap(translation => {
        const code = codeById.get(translation.languageId)
        return code && translation.value !== null ? [[code, translation.value]] : []
      })
    ),
  }
}
