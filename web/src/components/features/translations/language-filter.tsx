import type {Key} from 'react-aria-components'
import type {Language} from 'server/zero/schema'

import {LanguageFlag} from '#/components/blocks/language-flag'
import {Select, SelectItem, SelectSearchContent, SelectTrigger, SelectValue} from '#/components/ui/select'
import {pluralize} from '#/lib/utils'

import {useCurrentProject} from '../projects/current-project'
import {useTranslationsSearch} from './use-translations-search'

/** Picks which language columns the translations grid shows (`?langs=`), searchable by name or code. */
export function LanguageFilter() {
  const {project} = useCurrentProject()
  const {visibleLanguages, defaultVisibleLanguages, updateSearch} = useTranslationsSearch()

  function onChange(codes: Key[]) {
    // At least one column must stay visible; the default selection is stored as no filter, so new
    // languages (or assignments) show up without touching the URL.
    if (codes.length === 0) return
    updateSearch({langs: isSameSelection(codes, defaultVisibleLanguages) ? undefined : codes.map(String)})
  }

  return (
    <Select
      aria-label="Visible languages"
      selectionMode="multiple"
      value={visibleLanguages.map(language => language.code)}
      onChange={onChange}
    >
      <SelectTrigger size="sm" className="min-w-36 text-xs">
        <SelectValue>{() => selectionLabel(visibleLanguages, project.languages.length)}</SelectValue>
      </SelectTrigger>
      <SelectSearchContent className="min-w-56" searchPlaceholder="Search languages…">
        {project.languages.map(language => (
          <SelectItem key={language.id} id={language.code} textValue={`${language.name} ${language.code}`}>
            <LanguageFlag code={language.code} className="self-center" />
            {language.name}
            <span className="text-muted-foreground ml-auto self-center font-mono text-xs">{language.code}</span>
          </SelectItem>
        ))}
      </SelectSearchContent>
    </Select>
  )
}

function isSameSelection(codes: Key[], languages: readonly Language[]) {
  return codes.length === languages.length && languages.every(language => codes.includes(language.code))
}

/** "English" for one language, "All languages" for every one, "2 languages" otherwise. */
function selectionLabel(visibleLanguages: readonly Language[], languageCount: number) {
  if (visibleLanguages.length === languageCount) return 'All languages'
  if (visibleLanguages.length === 1) return visibleLanguages[0]!.name
  return pluralize(visibleLanguages.length, 'language')
}
