import type {ProjectListItem} from 'server/zero/schema'

import {LanguageMultiSelect} from '#/components/blocks/language-multi-select'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'
import {pluralize} from '#/lib/utils'

import {useCurrentProject} from '../projects/current-project'
import {ProjectAvatar} from '../projects/project-avatar'
import {isSameSelection} from '../translations/language-filter'
import type {ReviewableCounts} from './translation-queue-page'
import {useQueueLanguages, useTranslationQueueSearch} from './use-translation-queue-search'

interface QueueToolbarProps {
  projects: readonly ProjectListItem[]
  reviewableCounts: ReviewableCounts
  itemCount: number
  hasMore: boolean
}

export function QueueToolbar({projects, reviewableCounts, itemCount, hasMore}: QueueToolbarProps) {
  const {project} = useCurrentProject()
  const {updateSearch} = useTranslationQueueSearch()
  const {queueableLanguages, selectedLanguages, defaultSelectedLanguages} = useQueueLanguages()

  function onLanguagesChange(codes: string[]) {
    // The default selection is stored as no filter, so new languages (or assignments) show up without touching the URL.
    updateSearch({langs: isSameSelection(codes, defaultSelectedLanguages) ? undefined : codes})
  }

  return (
    <PageToolbar
      actions={
        <span className="text-muted-foreground text-xs tabular-nums">
          {pluralize(itemCount, 'translation')} to review
          {hasMore && '+'}
        </span>
      }
    >
      <Select
        aria-label="Project"
        value={project.slug}
        onChange={slug => updateSearch({project: String(slug), langs: undefined})}
      >
        <SelectTrigger size="sm" className="min-w-40 text-xs">
          <SelectValue>
            {() => (
              <>
                <ProjectAvatar project={project} />
                <span className="truncate">{project.name}</span>
              </>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {projects.map(item => (
            <SelectItem key={item.id} id={item.slug} textValue={item.name}>
              <ProjectAvatar project={item} className="self-center" />
              <span className="self-center">{item.name}</span>
              {reviewableCounts.has(item.id) && (
                <span className="text-muted-foreground ml-auto self-center text-xs tabular-nums">
                  {reviewableCounts.get(item.id)}
                </span>
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {queueableLanguages.length > 0 && (
        <LanguageMultiSelect
          aria-label="Languages"
          languages={queueableLanguages}
          selectedLanguages={selectedLanguages}
          onChange={onLanguagesChange}
        />
      )}
    </PageToolbar>
  )
}
