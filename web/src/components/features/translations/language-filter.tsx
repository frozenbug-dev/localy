import type {Language} from 'server/zero/schema'

import {LanguageMultiSelect} from '#/components/blocks/language-multi-select'

import {useCurrentProject} from '../projects/current-project'
import {useTranslationsSearch} from './use-translations-search'

/** Picks which language columns the translations grid shows (`?langs=`). */
export function LanguageFilter() {
  const {project} = useCurrentProject()
  const {visibleLanguages, defaultVisibleLanguages, updateSearch} = useTranslationsSearch()

  function onChange(codes: string[]) {
    // The default selection is stored as no filter, so new languages (or assignments) show up without touching the URL.
    updateSearch({langs: isSameSelection(codes, defaultVisibleLanguages) ? undefined : codes})
  }

  return (
    <LanguageMultiSelect
      aria-label="Visible languages"
      languages={project.languages}
      selectedLanguages={visibleLanguages}
      onChange={onChange}
    />
  )
}

export function isSameSelection(codes: readonly string[], languages: readonly Language[]) {
  return codes.length === languages.length && languages.every(language => codes.includes(language.code))
}
