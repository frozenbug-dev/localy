import {Add01Icon, Delete02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import type {ProjectMember} from 'server/zero/schema'

import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {PageToolbar} from '#/components/layout/page-toolbar'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '#/components/ui/table'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {addProjectMemberDialog} from './add-project-member-dialog'
import {ProjectRoleSelect, projectRoleLabels} from './project-role-select'

export function ProjectMembersList() {
  const {project, can} = useCurrentProject()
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

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-3">Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="max-w-40">Role</TableHead>
            <TableHead className="max-w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map(member => (
            <ProjectMemberRow key={member.id} member={member} canManage={canManage} />
          ))}
        </TableBody>
      </Table>
      <p className="text-muted-foreground px-3 py-2 text-xs">Workspace owners and admins can manage every project.</p>

      <addProjectMemberDialog.Viewport />
    </div>
  )
}

function ProjectMemberRow({member, canManage}: {member: ProjectMember; canManage: boolean}) {
  const {mutators, attemptMutation} = useZero()
  const name = member.user?.name ?? 'Unknown user'

  async function removeMember() {
    const result = await confirmDialog.open(`remove-project-member-${member.id}`, {
      title: 'Remove member',
      description: `Remove ${name} from this project?`,
      confirmLabel: 'Remove',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    await attemptMutation(mutators.projectMembers.remove({id: member.id}), async () => undefined)
  }

  return (
    <TableRow className="h-10">
      <TableCell className="px-3 font-medium">{name}</TableCell>
      <TableCell className="text-muted-foreground">{member.user?.email}</TableCell>
      <TableCell className="max-w-40">
        {canManage ? (
          <ProjectRoleSelect
            label={`Role of ${name}`}
            value={member.role}
            onChange={role =>
              void attemptMutation(mutators.projectMembers.changeRole({id: member.id, role}), async () => undefined)
            }
          />
        ) : (
          <Badge variant="outline">{projectRoleLabels[member.role]}</Badge>
        )}
      </TableCell>
      <TableCell className="max-w-12 justify-end">
        {canManage && (
          <RowActionsMenu label={`Actions for ${name}`}>
            <DropdownMenuItem variant="destructive" onClick={() => void removeMember()}>
              <HugeiconsIcon icon={Delete02Icon} />
              Remove
            </DropdownMenuItem>
          </RowActionsMenu>
        )}
      </TableCell>
    </TableRow>
  )
}
