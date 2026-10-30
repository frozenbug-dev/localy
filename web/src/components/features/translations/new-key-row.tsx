import {useRef, useState, type CSSProperties, type KeyboardEvent} from 'react'
import {KeyName} from 'server/zero/mutators'
import type {Language} from 'server/zero/schema'
import {cn} from 'tailwind-variants'
import {uuidv7} from 'uuidv7'

import {Input} from '#/components/ui/input'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {cellInputClassName, editingCellClassName} from './grid-cell-styles'
import {useTranslationsSearch} from './use-translations-search'

interface NewKeyRowProps {
  languages: readonly Language[]
  gridStyle: CSSProperties
}

/** Spreadsheet-style row pinned to the bottom of the grid: type a key (and values), press Enter, repeat. */
export function NewKeyRow({languages, gridStyle}: NewKeyRowProps) {
  const {project} = useCurrentProject()
  const {search} = useTranslationsSearch()
  const {mutators, attemptMutation} = useZero()
  const keyInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [isInvalid, setIsInvalid] = useState(false)

  const namespaceId = search.ns && search.ns !== 'default' ? search.ns : null
  const namespaceName = project.namespaces.find(namespace => namespace.id === namespaceId)?.name

  function clearRow() {
    setName('')
    setValues({})
    setIsInvalid(false)
    keyInputRef.current?.focus()
  }

  function createKey() {
    const parsedName = KeyName.safeParse(name)
    if (!parsedName.success) {
      setIsInvalid(true)
      keyInputRef.current?.focus()
      return
    }

    void attemptMutation(
      mutators.translationKeys.create({
        id: uuidv7(),
        projectId: project.id,
        namespaceId,
        name: parsedName.data,
        translations: filledTranslations(languages, values),
      }),
      async () => undefined
    )
    clearRow()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      createKey()
    }
    if (event.key === 'Escape') clearRow()
  }

  return (
    <div
      role="row"
      aria-label="New key"
      onKeyDown={onKeyDown}
      className="bg-background sticky bottom-0 z-20 grid border-t"
      style={gridStyle}
    >
      <div className={cn(editingCellClassName, 'sticky left-0 z-10')}>
        <Input
          ref={keyInputRef}
          aria-label="New key name"
          aria-invalid={isInvalid}
          placeholder={namespaceName ? `New key in ${namespaceName}…` : 'New key…'}
          value={name}
          onChange={event => {
            setName(event.target.value)
            setIsInvalid(false)
          }}
          className={cn(cellInputClassName, 'font-mono text-xs/5 md:text-xs/5 aria-invalid:text-destructive')}
        />
      </div>
      {languages.map(language => (
        <div key={language.id} className={cn(editingCellClassName, 'border-l')}>
          <Input
            aria-label={`New key value in ${language.name}`}
            placeholder={language.code}
            value={values[language.id] ?? ''}
            onChange={event => setValues(previous => ({...previous, [language.id]: event.target.value}))}
            className={cellInputClassName}
          />
        </div>
      ))}
    </div>
  )
}

function filledTranslations(languages: readonly Language[], values: Record<string, string>) {
  return languages
    .filter(language => values[language.id]?.trim())
    .map(language => ({id: uuidv7(), languageId: language.id, value: values[language.id]!}))
}
