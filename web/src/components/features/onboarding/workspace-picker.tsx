import {Add01Icon, ArrowRight01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link} from '@tanstack/react-router'
import type {ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {Button} from '#/components/ui/button'
import {Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle} from '#/components/ui/item'

interface WorkspaceChoice {
  id: string
  name: string
  slug: string
}

interface InvitationChoice {
  id: string
  organizationName: string
  role: string
}

interface WorkspacePickerProps {
  workspaces: WorkspaceChoice[]
  invitations: InvitationChoice[]
  /** The invitation from the invite link, highlighted. */
  highlightedInvitationId?: string
  /** The workspace or invitation being opened, which shows a spinner. */
  pendingId?: string
  onOpenWorkspace: (workspaceId: string) => void
  onAcceptInvitation: (invitationId: string) => void
}

/** Invitations first (with a Join button), then the user's workspaces, then a way to create one. */
export function WorkspacePicker({
  workspaces,
  invitations,
  highlightedInvitationId,
  pendingId,
  onOpenWorkspace,
  onAcceptInvitation,
}: WorkspacePickerProps) {
  return (
    <div className="flex flex-col gap-6">
      {invitations.length > 0 && (
        <PickerSection title="Invitations">
          {invitations.map(invitation => (
            <Item
              key={invitation.id}
              variant="outline"
              className={cn(invitation.id === highlightedInvitationId && 'border-primary bg-primary-surface-light')}
            >
              <ItemMedia>
                <WorkspaceInitial name={invitation.organizationName} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{invitation.organizationName}</ItemTitle>
                <ItemDescription>Invited as {invitation.role}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button
                  size="sm"
                  onClick={() => onAcceptInvitation(invitation.id)}
                  isPending={pendingId === invitation.id}
                >
                  Join
                </Button>
              </ItemActions>
            </Item>
          ))}
        </PickerSection>
      )}

      {workspaces.length > 0 && (
        <PickerSection title="Your workspaces">
          {workspaces.map(workspace => (
            <Item
              key={workspace.id}
              variant="outline"
              className="cursor-pointer text-left hover:bg-muted"
              render={props => <button {...props} type="button" onClick={() => onOpenWorkspace(workspace.id)} />}
            >
              <ItemMedia>
                <WorkspaceInitial name={workspace.name} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{workspace.name}</ItemTitle>
                <ItemDescription>/{workspace.slug}</ItemDescription>
              </ItemContent>
              <ItemActions className="text-muted-foreground">
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  className={cn('size-4', pendingId === workspace.id && 'animate-pulse')}
                />
              </ItemActions>
            </Item>
          ))}
        </PickerSection>
      )}

      <Item
        variant="outline"
        className="border-dashed text-muted-foreground hover:bg-muted hover:text-foreground"
        render={props => <Link {...props} to="/new" />}
      >
        <ItemMedia className="flex size-8 items-center justify-center rounded-md border border-dashed">
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Create a new workspace</ItemTitle>
        </ItemContent>
      </Item>
    </div>
  )
}

function PickerSection({title, children}: {title: string; children: ReactNode}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
      <ItemGroup>{children}</ItemGroup>
    </section>
  )
}

function WorkspaceInitial({name}: {name: string}) {
  return (
    <span className="flex size-8 items-center justify-center rounded-md bg-primary-surface text-sm font-semibold text-primary-border uppercase">
      {name.trim().charAt(0)}
    </span>
  )
}
