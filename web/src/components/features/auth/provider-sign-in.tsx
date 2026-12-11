import {GoogleIcon, SquareLock02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link} from '@tanstack/react-router'

import {Button} from '#/components/ui/button'
import {Separator} from '#/components/ui/separator'
import {authClient} from '#/lib/auth/client'
import {isAuthMethodEnabled} from '#/lib/runtime-config'

/** The enabled non-email sign-in methods, then a divider before the email form when that is enabled too. */
export function ProviderSignIn({callbackURL}: {callbackURL: string}) {
  const showGoogle = isAuthMethodEnabled('google')
  const showSso = isAuthMethodEnabled('sso')

  if (!showGoogle && !showSso) return null

  return (
    <>
      <div className="flex flex-col gap-y-2">
        {showGoogle && (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => void authClient.signIn.social({provider: 'google', callbackURL})}
          >
            <HugeiconsIcon icon={GoogleIcon} />
            Continue with Google
          </Button>
        )}

        {showSso && (
          // Keeps the current search: an MCP client's signed OAuth query has to reach the SSO sign-in request.
          <Link to="/auth/sso" search={true} className={Button.variants({variant: 'outline', className: 'w-full'})}>
            <HugeiconsIcon icon={SquareLock02Icon} />
            Continue with SSO
          </Link>
        )}
      </div>

      {isAuthMethodEnabled('email') && (
        <div className="my-6 flex items-center gap-x-3">
          <Separator className="flex-1" />
          <span className="shrink-0 text-xs text-muted-foreground">or with email</span>
          <Separator className="flex-1" />
        </div>
      )}
    </>
  )
}
