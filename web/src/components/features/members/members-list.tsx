import {
  Add01Icon,
  Cancel01Icon,
  Delete02Icon,
  Link01Icon,
  Mail01Icon,
  MailSend01Icon,
  UserMultiple02Icon,
  UserSwitchIcon,
} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {
  rowAttributes,
  useHistoryScrollState,
  useZeroVirtualizer,
  type GetPageQueryOptions,
  type GetSingleQueryOptions,
} from '@rocicorp/zero-virtual/react'
import {useRouteContext} from '@tanstack/react-router'
import {useCallback, useRef, type CSSProperties} from 'react'
import {queries, type MemberStart} from 'server/zero/queries'
import type {Member, WorkspaceRole} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '#/components/ui/dropdown-menu'
import {
  copyInvitationLink,
  useCancelInvitation,
  useRemoveMember,
  useResendInvitation,
  useUpdateMemberRole,
} from '#/lib/api/members'
import {useOrganizationInvitations} from '#/lib/api/workspaces'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

import {importMembersDialog} from './import-members-dialog'
import {inviteMemberDialog} from './invite-member-dialog'
import {canManageWorkspaceRole, getAssignableWorkspaceRoles, workspaceRoleLabels} from './workspace-role-options'

function getRowKey(member: Member) {
  return member.id
}

function toStartRow(member: Member): MemberStart {
  return {id: member.id, createdAt: member.createdAt!}
}

const ROW_HEIGHT = 48

function getQueryOptions(settled: boolean) {
  return {ttl: settled ? '5m' : '10s'} as const
}

const listContextParams = {
  sortField: 'createdAt' as const,
  sortDirection: 'desc' as const,
}

export function MembersList() {
  const parentRef = useRef<HTMLDivElement>(null)
  const [scrollState, onScrollStateChange] = useHistoryScrollState<MemberStart>()

  const canManageMembers = useIsWorkspaceAdmin()

  const {items, spaceBefore, spaceAfter, rowsEmpty, complete} = useZeroVirtualizer({
    listContextParams,
    getScrollElement: useCallback(() => parentRef.current, []),
    estimateSize: useCallback(() => ROW_HEIGHT, []),
    getRowKey,
    toStartRow,
    getPageQuery: useCallback(
      ({limit, start, dir, settled}: GetPageQueryOptions<MemberStart>) => ({
        query: queries.memberQueries.listMembers({
          limit,
          start,
          dir,
          sortField: listContextParams.sortField,
          sortDirection: listContextParams.sortDirection,
        }),
        options: getQueryOptions(settled),
      }),
      []
    ),
    getSingleQuery: useCallback(
      ({id, settled}: GetSingleQueryOptions) => ({
        query: queries.memberQueries.getMember({id}),
        options: getQueryOptions(settled),
      }),
      []
    ),
    scrollState,
    onScrollStateChange,
  })

  return (
    <div className="bg-background rounded-lg border">
      <div className="flex items-center justify-between px-6 py-3 border-b">
        <span className="text-muted-foreground text-sm">
          {!complete ? `~${items.length} members` : `${items.length} members`}
        </span>
        {canManageMembers && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void importMembersDialog.open('import-members', {})}>
              Import from CSV
            </Button>
            <Button size="sm" onPress={() => void inviteMemberDialog.open('invite-member', {})}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              Invite member
            </Button>
          </div>
        )}
      </div>
      {canManageMembers && <PendingInvitations />}
      <div ref={parentRef} style={{overflow: 'auto', height: 'calc(100dvh - 280px)'}}>
        <div>
          <div style={{height: spaceBefore}} />
          {rowsEmpty && complete ? (
            <EmptyState icon={UserMultiple02Icon} title="No members found" />
          ) : (
            items.map(({index, key, row}) => (
              <div key={key} {...rowAttributes(index, key)} className="border-b last:border-b-0">
                <MemberRow member={row} style={{height: ROW_HEIGHT}} />
              </div>
            ))
          )}
          <div style={{height: spaceAfter}} />
        </div>
      </div>
      <importMembersDialog.Viewport />
      <inviteMemberDialog.Viewport />
    </div>
  )
}

function PendingInvitations() {
  const {session} = useRouteContext({from: '/$workspace'})
  const {invitations} = useOrganizationInvitations()
  const {resendInvitation, isPending: isResending} = useResendInvitation()
  const {cancelInvitation, isPending: isCancelling} = useCancelInvitation()

  if (!invitations?.length) return null

  async function handleCancel(invitationId: string, email: string) {
    const result = await confirmDialog.open('cancel-invitation', {
      title: 'Cancel invitation',
      description: `Cancel the invitation sent to ${email}? They will no longer be able to join this workspace.`,
      confirmLabel: 'Cancel invitation',
      variant: 'destructive',
    })
    if (result === 'confirmed') {
      cancelInvitation(invitationId)
    }
  }

  return (
    <div className="border-b">
      <div className="flex items-center justify-between px-6 py-3 border-b">
        <span className="text-muted-foreground text-sm">
          {invitations.length} pending invitation{invitations.length === 1 ? '' : 's'}
        </span>
      </div>
      {invitations.map(invitation => (
        <div key={invitation.id} className="border-b last:border-b-0">
          <InvitationRow
            invitation={invitation}
            isResending={isResending}
            isCancelling={isCancelling}
            // better-auth only lets owners (re)invite owners.
            canResend={canManageWorkspaceRole(session.organization.role, invitation.role)}
            onResend={() =>
              resendInvitation({
                email: invitation.email,
                role: invitation.role,
                organizationId: invitation.organizationId,
              })
            }
            onCopy={() => void copyInvitationLink(invitation.id)}
            onCancel={() => void handleCancel(invitation.id, invitation.email)}
          />
        </div>
      ))}
    </div>
  )
}

interface PendingInvitation {
  id: string
  email: string
  role: WorkspaceRole
  organizationId: string
}

function InvitationRow({
  invitation,
  isResending,
  isCancelling,
  canResend,
  onResend,
  onCopy,
  onCancel,
}: {
  invitation: PendingInvitation
  isResending: boolean
  isCancelling: boolean
  canResend: boolean
  onResend: () => void
  onCopy: () => void
  onCancel: () => void
}) {
  return (
    <div style={{height: ROW_HEIGHT}} className="flex items-center gap-3 px-6 text-sm">
      <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{invitation.email}</div>
        <div className="text-muted-foreground truncate">Pending invitation</div>
      </div>
      <RoleBadge role={invitation.role} />
      <RowActionsMenu label={`Actions for ${invitation.email}`}>
        {canResend && (
          <DropdownMenuItem disabled={isResending} onClick={onResend}>
            <HugeiconsIcon icon={MailSend01Icon} />
            Resend invite
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onCopy}>
          <HugeiconsIcon icon={Link01Icon} />
          Copy invite link
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" disabled={isCancelling} onClick={onCancel}>
          <HugeiconsIcon icon={Cancel01Icon} />
          Cancel invite
        </DropdownMenuItem>
      </RowActionsMenu>
    </div>
  )
}

function MemberRow({member, style}: {member: Member | undefined; style?: CSSProperties}) {
  return (
    <div style={style} className="flex items-center gap-3 px-6 text-sm">
      {member ? (
        <>
          <HugeiconsIcon icon={UserMultiple02Icon} strokeWidth={2} className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex-1 min-w-0">
            <div className="font-medium truncate">{member.user?.name ?? member.userId}</div>
            <div className="text-muted-foreground truncate">{member.user?.email}</div>
          </div>
          <RoleBadge role={member.role} />
          <MemberActionsMenu member={member} />
        </>
      ) : (
        <>
          <div className="size-4 shrink-0 rounded-full bg-muted animate-pulse" />
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="h-3.5 w-28 bg-muted rounded animate-pulse" />
            <div className="h-3 w-40 bg-muted rounded animate-pulse" />
          </div>
          <div className="h-5 w-14 bg-muted rounded-full animate-pulse" />
        </>
      )}
    </div>
  )
}

/** Row menu to change a member's role or remove them; hidden on your own row and on rows you can't manage. */
function MemberActionsMenu({member}: {member: Member}) {
  const {session} = useRouteContext({from: '/$workspace'})
  const {updateMemberRole} = useUpdateMemberRole()
  const {removeMember, isPending: isRemoving} = useRemoveMember()

  const currentRole = session.organization.role
  const isOwnRow = member.userId === session.user.id
  if (isOwnRow || !canManageWorkspaceRole(currentRole, member.role)) return null

  const displayName = member.user?.name ?? member.user?.email ?? 'this member'
  const otherRoles = getAssignableWorkspaceRoles(currentRole).filter(role => role !== member.role)

  async function handleRemove() {
    const result = await confirmDialog.open('remove-member', {
      title: 'Remove member',
      description: `Remove ${displayName} from this workspace? They will lose access to all of its projects.`,
      confirmLabel: 'Remove',
      variant: 'destructive',
    })
    if (result === 'confirmed') {
      removeMember(member.id)
    }
  }

  return (
    <RowActionsMenu label={`Actions for ${displayName}`}>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <HugeiconsIcon icon={UserSwitchIcon} />
          Change role
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          {otherRoles.map(role => (
            <DropdownMenuItem key={role} onClick={() => updateMemberRole({memberId: member.id, role})}>
              {workspaceRoleLabels[role]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuItem variant="destructive" disabled={isRemoving} onClick={() => void handleRemove()}>
        <HugeiconsIcon icon={Delete02Icon} />
        Remove from workspace
      </DropdownMenuItem>
    </RowActionsMenu>
  )
}

function RoleBadge({role}: {role: WorkspaceRole}) {
  const variant = role === 'owner' ? undefined : role === 'admin' ? 'secondary' : 'outline'

  return (
    <Badge variant={variant} className="shrink-0">
      {workspaceRoleLabels[role]}
    </Badge>
  )
}
