import type {Key} from 'react-aria-components'
import type {Language} from 'server/zero/schema'

import {LanguageFlag} from '#/components/blocks/language-flag'
import {Select, SelectItem, SelectSearchContent, SelectTrigger, SelectValue} from '#/components/ui/select'
import {pluralize} from '#/lib/utils'

interface LanguageMultiSelectProps {
  'aria-label': string
  languages: readonly Language[]
  selectedLanguages: readonly Language[]
  /** Never called with an empty selection: at least one language stays selected. */
  onChange: (codes: string[]) => void
}

/** Compact multi-select of languages (by code), searchable by name or code. */
export function LanguageMultiSelect({
  'aria-label': ariaLabel,
  languages,
  selectedLanguages,
  onChange,
}: LanguageMultiSelectProps) {
  function onSelectionChange(codes: Key[]) {
    if (codes.length === 0) return
    onChange(codes.map(String))
  }

  return (
    <Select
      aria-label={ariaLabel}
      selectionMode="multiple"
      value={selectedLanguages.map(language => language.code)}
      onChange={onSelectionChange}
    >
      <SelectTrigger size="sm" className="min-w-36 text-xs">
        <SelectValue>{() => selectionLabel(selectedLanguages, languages.length)}</SelectValue>
      </SelectTrigger>
      <SelectSearchContent className="min-w-56" searchPlaceholder="Search languages…">
        {languages.map(language => (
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

/** "English" for one language, "All languages" for every one, "2 languages" otherwise. */
function selectionLabel(selectedLanguages: readonly Language[], languageCount: number) {
  if (selectedLanguages.length === languageCount) return 'All languages'
  if (selectedLanguages.length === 1) return selectedLanguages[0]!.name
  return pluralize(selectedLanguages.length, 'language')
}
