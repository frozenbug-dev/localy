import {Add01Icon, KeyboardIcon, Search01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useHotkey} from '@tanstack/react-hotkeys'
import {useDebouncedCallback} from '@tanstack/react-pacer'
import {useRef} from 'react'

import {HeaderActions} from '#/components/layout/header-actions'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {Button} from '#/components/ui/button'
import {InputGroup, InputGroupAddon, InputGroupInput, InputGroupText} from '#/components/ui/input-group'
import {Kbd} from '#/components/ui/kbd'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'

import {NamespaceLabel} from '../namespaces/namespace-icon'
import {useCurrentProject} from '../projects/current-project'
import {keyDialog} from './key-dialog'
import {LanguageFilter} from './language-filter'
import {shortcutsDialog} from './shortcuts-dialog'
import {translationHotkeys} from './translation-hotkeys'
import {useTranslationsSearch} from './use-translations-search'

const ALL_NAMESPACES = 'all'

/** Filters in the sub-header (search on the right); "Shortcuts" and "New key" go to the page header. */
export function TranslationsToolbar() {
  const {project, can} = useCurrentProject()
  const {search, updateSearch} = useTranslationsSearch()
  const updateSearchQuery = useDebouncedCallback((q: string) => updateSearch({q: q || undefined}), {wait: 200})
  const searchInputRef = useRef<HTMLInputElement>(null)

  function openCreateKeyDialog() {
    void keyDialog.open('create-key', {defaultNamespace: search.ns === 'default' ? undefined : search.ns})
  }

  useHotkey(translationHotkeys.focusSearch, () => searchInputRef.current?.select())
  useHotkey(translationHotkeys.createKey, openCreateKeyDialog, {enabled: can('maintainer')})

  return (
    <>
      <HeaderActions>
        <Button size="sm" variant="outline" onPress={() => void shortcutsDialog.open('shortcuts', {})}>
          <HugeiconsIcon icon={KeyboardIcon} strokeWidth={2} />
          Shortcuts
        </Button>
        {can('maintainer') && (
          <Button size="sm" onPress={openCreateKeyDialog}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            New key
            <Kbd hotkey={translationHotkeys.createKey} />
          </Button>
        )}
      </HeaderActions>

      <PageToolbar
        actions={
          <InputGroup className="h-7 w-64">
            <InputGroupAddon>
              <HugeiconsIcon icon={Search01Icon} strokeWidth={2} className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchInputRef}
              aria-label="Search keys"
              className="text-xs"
              placeholder="Search keys…"
              defaultValue={search.q}
              onChange={event => updateSearchQuery(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Escape') event.currentTarget.blur()
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupText>
                <Kbd hotkey={translationHotkeys.focusSearch} />
              </InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        }
      >
        <Select
          aria-label="Namespace"
          value={search.ns ?? ALL_NAMESPACES}
          onChange={value =>
            updateSearch({ns: value === ALL_NAMESPACES ? undefined : (String(value) as typeof search.ns)})
          }
        >
          <SelectTrigger size="sm" className="min-w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem id={ALL_NAMESPACES}>All namespaces</SelectItem>
            <SelectItem id="default" textValue="Default namespace">
              <NamespaceLabel namespace={null} defaultLabel="Default namespace" />
            </SelectItem>
            {project.namespaces.map(namespace => (
              <SelectItem key={namespace.id} id={namespace.id} textValue={namespace.name}>
                <NamespaceLabel namespace={namespace} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <LanguageFilter />
      </PageToolbar>
    </>
  )
}
