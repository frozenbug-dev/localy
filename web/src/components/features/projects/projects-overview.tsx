import {Add01Icon, Delete02Icon, FolderLibraryIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {useNavigate, useParams} from '@tanstack/react-router'
import {queries} from 'server/zero/queries'
import type {ProjectListItem} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import type {ResourceAction} from '#/components/blocks/resource-list/resource-actions'
import {ResourceItem, ResourceItemEnd, ResourceItemName} from '#/components/blocks/resource-list/resource-item'
import {ResourceList} from '#/components/blocks/resource-list/resource-list'
import {ShortDate} from '#/components/blocks/short-date'
import {HeaderActions} from '#/components/layout/header-actions'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'
import {pluralize} from '#/lib/utils'
import {useZero} from '#/lib/zero/use-zero'

import {MemberAvatar} from '../members/member-avatar'
import {createProjectDialog} from './create-project-dialog'
import {ProjectAvatar} from './project-avatar'
import {ProjectProgress} from './project-progress'

export function ProjectsOverview() {
  const {workspace} = useParams({from: '/$workspace'})
  const navigate = useNavigate()
  const isWorkspaceAdmin = useIsWorkspaceAdmin()
  const actions = useProjectActions()
  const [projects, result] = useQuery(queries.projectQueries.listProjects())

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {isWorkspaceAdmin && (
        <HeaderActions>
          <Button size="sm" onPress={() => void createProjectDialog.open('create-project', {})}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            New project
          </Button>
        </HeaderActions>
      )}

      <ResourceList<ProjectListItem>
        label="Projects"
        items={projects}
        getId={getProjectId}
        actions={isWorkspaceAdmin ? actions : []}
        onActivate={project =>
          void navigate({to: '/$workspace/projects/$project/translations', params: {workspace, project: project.slug}})
        }
        empty={
          result.type !== 'unknown' && (
            <EmptyState
              icon={FolderLibraryIcon}
              title="No projects yet"
              description={
                isWorkspaceAdmin
                  ? 'Create your first project to start translating.'
                  : 'You are not part of any project yet. Ask a workspace admin to add you.'
              }
            />
          )
        }
        renderItem={project => (
          <ResourceItem key={project.id} id={project.id}>
            <ProjectAvatar project={project} size="default" />
            <ResourceItemName title={project.name} description={project.slug} />
            <ResourceItemEnd>
              <ProjectProgress
                keyCount={project.keyCount}
                translationCount={project.translationCount}
                languageCount={project.languages.length}
              />
              <MemberAvatar memberId={project.ownerMemberId} />
              <ShortDate value={project.createdAt} />
            </ResourceItemEnd>
          </ResourceItem>
        )}
      />
    </div>
  )
}

function getProjectId(project: ProjectListItem) {
  return project.id
}

function useProjectActions(): ResourceAction<ProjectListItem>[] {
  const {mutators, attemptMutation} = useZero()

  async function deleteProjects(projects: ProjectListItem[]) {
    const result = await confirmDialog.open('delete-projects', {
      title: `Delete ${pluralize(projects.length, 'project')}`,
      description:
        projects.length === 1
          ? `Delete ${projects[0]!.name} with all of its languages, keys and translations?`
          : `Delete ${projects.map(project => project.name).join(', ')} with all of their languages, keys and translations?`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    for (const project of projects) {
      await attemptMutation(mutators.projects.delete({id: project.id}), async () => undefined)
    }
  }

  return [{key: 'delete', label: 'Delete', icon: Delete02Icon, variant: 'destructive', onSelect: deleteProjects}]
}
