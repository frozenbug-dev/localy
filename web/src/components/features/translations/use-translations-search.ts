import {useNavigate, useSearch} from '@tanstack/react-router'
import {useMemo} from 'react'

import {useCurrentProject} from '../projects/current-project'
import {defaultLanguages} from './default-languages'

const route = '/$workspace/projects/$project/translations'

/** Translations grid filters live in the URL so they survive reloads and can be shared. */
export function useTranslationsSearch() {
  const search = useSearch({from: route})
  const navigate = useNavigate({from: route})
  const {project, role, assignedLanguageIds} = useCurrentProject()

  const defaultVisibleLanguages = useMemo(
    () => defaultLanguages({languages: project.languages, role, assignedLanguageIds}),
    [project.languages, role, assignedLanguageIds]
  )

  const visibleLanguages = useMemo(() => {
    if (!search.langs?.length) return defaultVisibleLanguages
    return project.languages.filter(language => search.langs!.includes(language.code))
  }, [project.languages, search.langs, defaultVisibleLanguages])

  function updateSearch(changes: Partial<typeof search>) {
    void navigate({search: previous => ({...previous, ...changes}), replace: true})
  }

  return {search, visibleLanguages, defaultVisibleLanguages, updateSearch}
}
