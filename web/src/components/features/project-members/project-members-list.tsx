import {Add01Icon, Delete02Icon, UserSwitchIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import {projectRoles, type ProjectMember} from 'server/zero/schema'

import type {ResourceAction} from '#/components/blocks/resource-list/resource-actions'
import {ResourceItem, ResourceItemEnd, ResourceItemName} from '#/components/blocks/resource-list/resource-item'
import {ResourceList} from '#/components/blocks/resource-list/resource-list'
import {ShortDate} from '#/components/blocks/short-date'
import {UserAvatar} from '#/components/blocks/user-avatar'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {pluralize} from '#/lib/utils'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {addProjectMemberDialog} from './add-project-member-dialog'
import {projectRoleLabels} from './project-role-options'

export function ProjectMembersList() {
  const {project, can} = useCurrentProject()
  const actions = useProjectMemberActions()
  const [members] = useQuery(queries.projectMemberQueries.listProjectMembers({projectId: project.id}))
  const canManage = can('maintainer')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageToolbar
        title="Members"
        actions={
          canManage && (
            <Button
              size="sm"
              onPress={() =>
                void addProjectMemberDialog.open('add-project-member', {
                  existingUserIds: members.map(member => member.userId),
                })
              }
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              Add member
            </Button>
          )
        }
      />

      <ResourceList<ProjectMember>
        label="Project members"
        items={members}
        getId={getMemberId}
        actions={canManage ? actions : []}
        footer={
          <p className="text-muted-foreground px-5 py-2 text-xs">
            Workspace owners and admins can manage every project.
          </p>
        }
        renderItem={member => (
          <ResourceItem key={member.id} id={member.id}>
            <UserAvatar user={member.user} size="default" />
            <ResourceItemName title={member.user?.name ?? 'Unknown user'} description={member.user?.email} />
            <ResourceItemEnd>
              <Badge variant="outline">{projectRoleLabels[member.role]}</Badge>
              <ShortDate value={member.createdAt} />
            </ResourceItemEnd>
          </ResourceItem>
        )}
      />

      <addProjectMemberDialog.Viewport />
    </div>
  )
}

function getMemberId(member: ProjectMember) {
  return member.id
}

function useProjectMemberActions(): ResourceAction<ProjectMember>[] {
  const {mutators, attemptMutation} = useZero()

  async function changeRole(members: ProjectMember[], role: ProjectMember['role']) {
    for (const member of members) {
      await attemptMutation(mutators.projectMembers.changeRole({id: member.id, role}), async () => undefined)
    }
  }

  async function removeMembers(members: ProjectMember[]) {
    const result = await confirmDialog.open('remove-project-members', {
      title: `Remove ${pluralize(members.length, 'member')}`,
      description: `Remove ${members.map(member => member.user?.name ?? 'Unknown user').join(', ')} from this project?`,
      confirmLabel: 'Remove',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    for (const member of members) {
      await attemptMutation(mutators.projectMembers.remove({id: member.id}), async () => undefined)
    }
  }

  return [
    {
      key: 'change-role',
      label: 'Change role',
      icon: UserSwitchIcon,
      actions: projectRoles.map(role => ({
        key: role,
        label: projectRoleLabels[role],
        onSelect: members => changeRole(members, role),
      })),
    },
    {key: 'remove', label: 'Remove from project', icon: Delete02Icon, variant: 'destructive', onSelect: removeMembers},
  ]
}
