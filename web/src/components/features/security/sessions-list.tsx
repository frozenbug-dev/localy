import {ComputerIcon, SmartphoneIcon, Tablet01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {toast} from 'sonner'

import {ShortDate} from '#/components/blocks/short-date'
import {SettingsCard} from '#/components/layout/settings-card'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle} from '#/components/ui/item'
import {Spinner} from '#/components/ui/spinner'
import {
  useRevokeOtherSessions,
  useRevokeSession,
  useSessions,
  useSignInAgain,
  type ActiveSession,
} from '#/lib/api/sessions'
import {describeUserAgent, type DeviceKind} from '#/lib/user-agent'

const DEVICE_ICONS: Record<DeviceKind, typeof ComputerIcon> = {
  desktop: ComputerIcon,
  mobile: SmartphoneIcon,
  tablet: Tablet01Icon,
}

export function SessionsList() {
  const {sessions, needsFreshSignIn, isLoading} = useSessions()
  const {revokeOtherSessions, isPending} = useRevokeOtherSessions()
  const hasOtherSessions = sessions?.some(session => !session.isCurrent) ?? false

  async function signOutOtherSessions() {
    const result = await confirmDialog.open('revoke-other-sessions', {
      title: 'Sign out of all other sessions',
      description: 'Every other browser and device signed in to your account is signed out. This one stays signed in.',
      confirmLabel: 'Sign out others',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    revokeOtherSessions(undefined, {
      onSuccess: () => toast.success('Signed out of all other sessions'),
      onError: error => toast.error(error.message),
    })
  }

  return (
    <SettingsCard
      title="Active sessions"
      description="Browsers and devices signed in to your account. Sign out of any you don't recognize."
      footer={
        hasOtherSessions && (
          <Button variant="destructive" onClick={signOutOtherSessions} isPending={isPending}>
            Sign out of all other sessions
          </Button>
        )
      }
    >
      {needsFreshSignIn ? (
        <FreshSignInPrompt />
      ) : isLoading || !sessions ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-5" />
        </div>
      ) : (
        <ItemGroup>
          {sessions.map(session => (
            <SessionItem key={session.id} session={session} />
          ))}
        </ItemGroup>
      )}
    </SettingsCard>
  )
}

function FreshSignInPrompt() {
  const {signInAgain, isPending} = useSignInAgain()

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        To keep this list private, sign in again to see your sessions. You signed in more than a day ago.
      </p>
      <Button
        variant="outline"
        onClick={() => signInAgain({onError: error => toast.error(error.message)})}
        isPending={isPending}
      >
        Sign in again
      </Button>
    </div>
  )
}

function SessionItem({session}: {session: ActiveSession}) {
  const {revokeSession, isPending} = useRevokeSession()
  const device = describeUserAgent(session.userAgent)
  const deviceName = `${device.browser} on ${device.os}`

  async function signOutSession() {
    const result = await confirmDialog.open('revoke-session', {
      title: `Sign out ${deviceName}`,
      description: 'That browser is signed out the next time it makes a request.',
      confirmLabel: 'Sign out',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    revokeSession(session.token, {
      onSuccess: () => toast.success(`Signed out ${deviceName}`),
      onError: error => toast.error(error.message),
    })
  }

  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <HugeiconsIcon icon={DEVICE_ICONS[device.kind]} strokeWidth={2} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          {deviceName}
          {session.isCurrent && <Badge variant="secondary">This device</Badge>}
        </ItemTitle>
        <ItemDescription className="flex flex-wrap items-center gap-x-1">
          {session.ipAddress && <span>{session.ipAddress} ·</span>}
          <span>Last active</span>
          <ShortDate value={session.updatedAt} className="tabular-nums" />
          <span>· Signed in</span>
          <ShortDate value={session.createdAt} className="tabular-nums" />
        </ItemDescription>
      </ItemContent>
      {!session.isCurrent && (
        <ItemActions>
          <Button variant="ghost" onClick={signOutSession} isPending={isPending}>
            Sign out
          </Button>
        </ItemActions>
      )}
    </Item>
  )
}
