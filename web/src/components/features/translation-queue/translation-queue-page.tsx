import {FolderLibraryIcon, LanguageSkillIcon, ViewIcon} from '@hugeicons/core-free-icons'
import {useQuery} from '@rocicorp/zero/react'
import {useMemo} from 'react'
import {queries} from 'server/zero/queries'
import type {ProjectListItem} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import {Spinner} from '#/components/ui/spinner'

import {useCurrentProject} from '../projects/current-project'
import {LoadCurrentProject} from '../projects/load-current-project'
import {QueueToolbar} from './queue-toolbar'
import {TranslationQueueList} from './translation-queue-list'
import {useTranslationQueue} from './use-translation-queue'
import {useQueueLanguages, useTranslationQueueSearch} from './use-translation-queue-search'

/** Unverified translations of one project (picked in the toolbar), to translate or review one by one. */
export function TranslationQueuePage() {
  const {search} = useTranslationQueueSearch()
  const [projects, result] = useQuery(queries.projectQueries.listProjects())
  const reviewableCounts = useReviewableCounts()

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

  const slug = search.project ?? defaultQueueProject(projects, reviewableCounts).slug

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Keyed so paging restarts when switching projects. */}
      <LoadCurrentProject key={slug} slug={slug}>
        <ProjectQueue projects={projects} reviewableCounts={reviewableCounts} />
      </LoadCurrentProject>
    </div>
  )
}

interface ProjectQueueProps {
  projects: readonly ProjectListItem[]
  reviewableCounts: ReviewableCounts
}

function ProjectQueue({projects, reviewableCounts}: ProjectQueueProps) {
  const {queueableLanguages, selectedLanguages} = useQueueLanguages()
  const {items, isLoading, isLoadingMore, hasMore, loadMore} = useTranslationQueue(selectedLanguages)

  return (
    <>
      <QueueToolbar
        projects={projects}
        reviewableCounts={reviewableCounts}
        itemCount={items.length}
        hasMore={hasMore}
      />
      {queueableLanguages.length === 0 ? (
        <NoQueueableLanguages />
      ) : (
        <TranslationQueueList
          items={items}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          hasMore={hasMore}
          onLoadMore={loadMore}
        />
      )}
    </>
  )
}

/** Shown when the user may not translate any language of the project. */
function NoQueueableLanguages() {
  const {role} = useCurrentProject()

  if (role === 'translator') {
    return (
      <EmptyState
        icon={LanguageSkillIcon}
        title="No languages assigned"
        description="You don't have any languages assigned in this project. Ask an administrator to assign you a language."
        className="flex-1"
      />
    )
  }
  return (
    <EmptyState
      icon={ViewIcon}
      title="View-only access"
      description="You can view this project but not translate it. Ask an administrator for translator access."
      className="flex-1"
    />
  )
}

/** Translations the user may review, by project id; projects without any are missing. */
export type ReviewableCounts = ReadonlyMap<string, number>

function useReviewableCounts(): ReviewableCounts {
  const [rows] = useQuery(queries.translationQueries.countReviewableByProject())
  return useMemo(() => new Map(rows.map(row => [row.projectId, row.count])), [rows])
}

/** The first project with something to review; the first project otherwise. */
function defaultQueueProject(projects: readonly ProjectListItem[], reviewableCounts: ReviewableCounts) {
  return projects.find(project => reviewableCounts.has(project.id)) ?? projects[0]!
}
