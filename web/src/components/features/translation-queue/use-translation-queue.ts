import {useQuery} from '@rocicorp/zero/react'
import {useMemo, useState} from 'react'
import {queries} from 'server/zero/queries'
import type {Language, TranslationKey} from 'server/zero/schema'

import {useCurrentProject} from '../projects/current-project'

const PAGE_SIZE = 50

/** One missing translation: a key without a value in one language. */
export interface QueueItem {
  /** The id of the untranslated row, reused when the translation is applied. */
  translationId: string
  translationKey: TranslationKey
  language: Language
  /** The key's text in the base language, shown as what to translate from. */
  sourceText: string | null | undefined
}

/** Untranslated rows of the current project in `languages`; `loadMore` (on scroll) raises the limit by a page. */
export function useTranslationQueue(languages: readonly Language[]) {
  const {project} = useCurrentProject()
  const [limit, setLimit] = useState(PAGE_SIZE)
  const baseLanguage = project.languages.find(language => language.isBase)

  const [untranslatedRows, result] = useQuery(
    languages.length > 0 &&
      baseLanguage &&
      queries.translationQueries.listUntranslated({
        projectId: project.id,
        languageIds: languages.map(language => language.id),
        baseLanguageId: baseLanguage.id,
        limit,
      })
  )

  const items = useMemo(() => {
    const languagesById = new Map(languages.map(language => [language.id, language]))
    return (untranslatedRows ?? []).flatMap((row): QueueItem[] => {
      const language = languagesById.get(row.languageId)
      if (!row.key || !language) return []
      return [{translationId: row.id, translationKey: row.key, language, sourceText: row.key.translations[0]?.value}]
    })
  }, [untranslatedRows, languages])

  const isPending = result.type === 'unknown'
  return {
    items,
    isLoading: isPending && items.length === 0,
    isLoadingMore: isPending && items.length > 0,
    hasMore: (untranslatedRows?.length ?? 0) >= limit,
    loadMore: () => setLimit(previous => previous + PAGE_SIZE),
  }
}
