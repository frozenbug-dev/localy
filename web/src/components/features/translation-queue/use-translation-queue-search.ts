import {useNavigate, useSearch} from '@tanstack/react-router'
import {useMemo} from 'react'

import {useCurrentProject} from '../projects/current-project'
import {defaultQueueLanguages} from '../translations/default-languages'

const route = '/$workspace/queue'

/** The queue's project and languages live in the URL so they survive reloads and can be shared. */
export function useTranslationQueueSearch() {
  const search = useSearch({from: route})
  const navigate = useNavigate({from: route})

  function updateSearch(changes: Partial<typeof search>) {
    void navigate({search: previous => ({...previous, ...changes}), replace: true})
  }

  return {search, updateSearch}
}

/** Non-base languages the queue can list, and the ones it lists now (`?langs=`, or the role's defaults). */
export function useQueueLanguages() {
  const {search} = useTranslationQueueSearch()
  const {project, role, assignedLanguageIds} = useCurrentProject()

  const queueableLanguages = useMemo(() => project.languages.filter(language => !language.isBase), [project.languages])

  const defaultSelectedLanguages = useMemo(
    () => defaultQueueLanguages({languages: project.languages, role, assignedLanguageIds}),
    [project.languages, role, assignedLanguageIds]
  )

  const selectedLanguages = useMemo(() => {
    if (!search.langs?.length) return defaultSelectedLanguages
    return queueableLanguages.filter(language => search.langs!.includes(language.code))
  }, [queueableLanguages, search.langs, defaultSelectedLanguages])

  return {queueableLanguages, selectedLanguages, defaultSelectedLanguages}
}
