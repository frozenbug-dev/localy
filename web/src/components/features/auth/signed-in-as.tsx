import {Button} from '#/components/ui/button'
import {useProfile} from '#/lib/api/profile'
import {useSignOut} from '#/lib/api/sessions'

/** "Signed in as jane@acme.com · Sign out", for onboarding screens where there's no app menu yet. */
export function SignedInAs() {
  const {user} = useProfile()
  const {signOut, isPending} = useSignOut()

  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-1">
      {user && <span>Signed in as {user.email} ·</span>}
      <Button
        variant="link"
        size="xs"
        className="h-auto px-0 text-sm text-foreground"
        onClick={() => signOut('/auth')}
        isPending={isPending}
      >
        Sign out
      </Button>
    </span>
  )
}
