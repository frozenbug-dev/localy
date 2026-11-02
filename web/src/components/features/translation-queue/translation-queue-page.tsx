import {FolderLibraryIcon} from '@hugeicons/core-free-icons'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import type {ProjectListItem} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import {Spinner} from '#/components/ui/spinner'

import {LoadCurrentProject} from '../projects/load-current-project'
import {QueueToolbar} from './queue-toolbar'
import {TranslationQueueList} from './translation-queue-list'
import {useTranslationQueue} from './use-translation-queue'
import {useQueueLanguages, useTranslationQueueSearch} from './use-translation-queue-search'

/** Missing translations of one project (picked in the toolbar), to fill in one by one. */
export function TranslationQueuePage() {
  const {search} = useTranslationQueueSearch()
  const [projects, result] = useQuery(queries.projectQueries.listProjects())

  if (projects.length === 0) {
    if (result.type === 'unknown') {
      return (
        <div className="flex flex-1 items-center justify-center">
          <Spinner />
        </div>
      )
    }
    return <EmptyState icon={FolderLibraryIcon} title="No projects yet" className="flex-1" />
  }

  const slug = search.project ?? defaultQueueProject(projects).slug

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Keyed so paging restarts when switching projects. */}
      <LoadCurrentProject key={slug} slug={slug}>
        <ProjectQueue projects={projects} />
      </LoadCurrentProject>
    </div>
  )
}

function ProjectQueue({projects}: {projects: readonly ProjectListItem[]}) {
  const {selectedLanguages} = useQueueLanguages()
  const {items, isLoading, isLoadingMore, hasMore, loadMore} = useTranslationQueue(selectedLanguages)

  return (
    <>
      <QueueToolbar projects={projects} itemCount={items.length} hasMore={hasMore} />
      <TranslationQueueList
        items={items}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        hasMore={hasMore}
        onLoadMore={loadMore}
      />
    </>
  )
}

/** The first project that still has missing translations, by its counters; the first project otherwise. */
function defaultQueueProject(projects: readonly ProjectListItem[]) {
  return projects.find(hasMissingTranslations) ?? projects[0]!
}

function hasMissingTranslations(project: ProjectListItem) {
  return (project.translationCount ?? 0) < (project.keyCount ?? 0) * project.languages.length
}
