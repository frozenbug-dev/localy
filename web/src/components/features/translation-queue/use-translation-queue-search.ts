import {useNavigate, useSearch} from '@tanstack/react-router'

import {useCurrentProject} from '../projects/current-project'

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

/** Non-base languages the user may translate (all for maintainers, assigned ones for translators), and the ones listed now (`?langs=`, or all of them). */
export function useQueueLanguages() {
  const {search} = useTranslationQueueSearch()
  const {project, canTranslate} = useCurrentProject()

  const queueableLanguages = project.languages.filter(language => !language.isBase && canTranslate(language.id))
  const defaultSelectedLanguages = queueableLanguages

  const requestedLanguages = queueableLanguages.filter(language => search.langs?.includes(language.code))
  // Codes the user can't translate (e.g. from a shared URL) are dropped; with none left, fall back to the defaults.
  const selectedLanguages = requestedLanguages.length > 0 ? requestedLanguages : defaultSelectedLanguages

  return {queueableLanguages, selectedLanguages, defaultSelectedLanguages}
}
