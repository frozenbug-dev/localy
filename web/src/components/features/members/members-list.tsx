import {Cancel01Icon, Link01Icon, Mail01Icon, MailSend01Icon, UserMultiple02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {
  rowAttributes,
  useHistoryScrollState,
  useZeroVirtualizer,
  type GetPageQueryOptions,
  type GetSingleQueryOptions,
} from '@rocicorp/zero-virtual/react'
import {useCallback, useRef, type CSSProperties} from 'react'
import {queries, type MemberStart} from 'server/zero/queries'
import type {Member} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {useCancelInvitation, useResendInvitation, copyInvitationLink} from '#/lib/api/members'
import {useOrganizationInvitations} from '#/lib/api/workspaces'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

import {importMembersDialog} from './import-members-dialog'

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

  const canImport = useIsWorkspaceAdmin()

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
        {canImport && (
          <Button variant="outline" size="sm" onClick={() => void importMembersDialog.open('import-members', {})}>
            Import from CSV
          </Button>
        )}
      </div>
      {canImport && <PendingInvitations />}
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
    </div>
  )
}

function PendingInvitations() {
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
  role: 'owner' | 'admin' | 'member'
  organizationId: string
}

function InvitationRow({
  invitation,
  isResending,
  isCancelling,
  onResend,
  onCopy,
  onCancel,
}: {
  invitation: PendingInvitation
  isResending: boolean
  isCancelling: boolean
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
        <DropdownMenuItem disabled={isResending} onClick={onResend}>
          <HugeiconsIcon icon={MailSend01Icon} />
          Resend invite
        </DropdownMenuItem>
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

function RoleBadge({role}: {role: string}) {
  const variant = role === 'owner' ? undefined : role === 'admin' ? 'secondary' : 'outline'

  return (
    <Badge variant={variant} className="shrink-0">
      {role}
    </Badge>
  )
}
