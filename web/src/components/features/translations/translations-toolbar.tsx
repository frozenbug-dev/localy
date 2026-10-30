import {Add01Icon, Globe02Icon, Search01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useDebouncedCallback} from '@tanstack/react-pacer'

import {HeaderActions} from '#/components/layout/header-actions'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {Button} from '#/components/ui/button'
import {InputGroup, InputGroupAddon, InputGroupInput} from '#/components/ui/input-group'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'

import {useCurrentProject} from '../projects/current-project'
import {keyDialog} from './key-dialog'
import {LanguageFilter} from './language-filter'
import {manageLanguagesDialog} from './manage-languages-dialog'
import {useTranslationsSearch} from './use-translations-search'

const ALL_NAMESPACES = 'all'

/** Filters in the sub-header (search on the right); "Languages" and "New key" go to the page header. */
export function TranslationsToolbar() {
  const {project, can} = useCurrentProject()
  const {search, updateSearch} = useTranslationsSearch()
  const updateSearchQuery = useDebouncedCallback((q: string) => updateSearch({q: q || undefined}), {wait: 200})

  return (
    <>
      {can('maintainer') && (
        <HeaderActions>
          <Button variant="ghost" size="sm" onPress={() => void manageLanguagesDialog.open('manage-languages', {})}>
            <HugeiconsIcon icon={Globe02Icon} strokeWidth={2} />
            Languages
          </Button>
          <Button
            size="sm"
            onPress={() =>
              void keyDialog.open('create-key', {defaultNamespace: search.ns === 'default' ? undefined : search.ns})
            }
          >
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            New key
          </Button>
        </HeaderActions>
      )}

      <PageToolbar
        actions={
          <InputGroup className="h-7 w-64">
            <InputGroupAddon>
              <HugeiconsIcon icon={Search01Icon} strokeWidth={2} className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search keys"
              placeholder="Search keys…"
              defaultValue={search.q}
              onChange={event => updateSearchQuery(event.target.value)}
            />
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
          <SelectTrigger size="sm" className="min-w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem id={ALL_NAMESPACES}>All namespaces</SelectItem>
            <SelectItem id="default">Default namespace</SelectItem>
            {project.namespaces.map(namespace => (
              <SelectItem key={namespace.id} id={namespace.id}>
                {namespace.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <LanguageFilter />
      </PageToolbar>
    </>
  )
}
