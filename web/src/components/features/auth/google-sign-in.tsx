import {GoogleIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'

import {Button} from '#/components/ui/button'
import {Separator} from '#/components/ui/separator'
import {authClient} from '#/lib/auth/client'

/** "Continue with Google", then a divider before the email form. */
export function GoogleSignIn({callbackURL}: {callbackURL: string}) {
  return (
    <>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => void authClient.signIn.social({provider: 'google', callbackURL})}
      >
        <HugeiconsIcon icon={GoogleIcon} />
        Continue with Google
      </Button>

      <div className="my-6 flex items-center gap-x-3">
        <Separator className="flex-1" />
        <span className="shrink-0 text-xs text-muted-foreground">or with email</span>
        <Separator className="flex-1" />
      </div>
    </>
  )
}
