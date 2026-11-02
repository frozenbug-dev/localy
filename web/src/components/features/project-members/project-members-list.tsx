import {Add01Icon, Delete02Icon, LanguageSquareIcon, UserSwitchIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import {projectRoles, type ProjectMember} from 'server/zero/schema'

import {LanguageFlag} from '#/components/blocks/language-flag'
import type {ResourceAction} from '#/components/blocks/resource-list/resource-actions'
import {ResourceItem, ResourceItemEnd, ResourceItemName} from '#/components/blocks/resource-list/resource-item'
import {ResourceList} from '#/components/blocks/resource-list/resource-list'
import {ShortDate} from '#/components/blocks/short-date'
import {UserAvatar} from '#/components/blocks/user-avatar'
import {HeaderActions} from '#/components/layout/header-actions'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {Skeleton} from '#/components/ui/skeleton'
import {pluralize} from '#/lib/utils'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {addProjectMemberDialog} from './add-project-member-dialog'
import {assignLanguagesDialog} from './assign-languages-dialog'
import {projectRoleLabels} from './project-role-options'

export function ProjectMembersList() {
  const {project, can} = useCurrentProject()
  const actions = useProjectMemberActions()
  const [members] = useQuery(queries.projectMemberQueries.listProjectMembers({projectId: project.id}))
  const canManage = can('maintainer')

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {canManage && (
        <HeaderActions>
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
        </HeaderActions>
      )}

      <ResourceList<ProjectMember>
        label="Project members"
        items={members}
        getId={getMemberId}
        actions={canManage ? actions : []}
        renderItem={member => (
          <ResourceItem key={member.id} id={member.id}>
            <UserAvatar user={member.user} size="default" />
            <ResourceItemName
              // The membership can sync a moment before its user row; a user can't be missing otherwise.
              title={member.user?.name ?? <Skeleton className="h-4 w-32" />}
              description={member.user?.email}
            />
            <ResourceItemEnd>
              {member.role === 'translator' && <AssignedLanguages member={member} />}
              <Badge variant="outline">{projectRoleLabels[member.role]}</Badge>
              <ShortDate value={member.createdAt} />
            </ResourceItemEnd>
          </ResourceItem>
        )}
      />

      <addProjectMemberDialog.Viewport />
      <assignLanguagesDialog.Viewport />
    </div>
  )
}

/** A translator's language flags (name on hover); "No languages" flags one who can only read. */
function AssignedLanguages({member}: {member: ProjectMember}) {
  const languages = [...(member.assignedLanguages ?? [])].sort((first, second) => first.code.localeCompare(second.code))
  if (languages.length === 0) return <span className="text-muted-foreground text-xs">No languages</span>

  return (
    <span className="flex items-center gap-1.5">
      {languages.map(language => (
        <span key={language.id} role="img" aria-label={language.name} title={language.name} className="flex">
          <LanguageFlag code={language.code} />
        </span>
      ))}
    </span>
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
      key: 'assign-languages',
      label: 'Assign languages',
      icon: LanguageSquareIcon,
      isAvailable: members => members.length === 1 && members[0]!.role === 'translator',
      onSelect: ([member]) => void assignLanguagesDialog.open(`assign-languages-${member!.id}`, {member: member!}),
    },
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
