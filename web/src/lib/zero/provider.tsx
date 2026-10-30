import {ZeroProvider as ZProvider} from '@rocicorp/zero/react'
import {useRouteContext} from '@tanstack/react-router'
import {useMemo, type PropsWithChildren} from 'react'
import {mutators} from 'server/zero/mutators'
import {schema} from 'server/zero/schema'
import {toast} from 'sonner'

export function ZeroProvider({children}: PropsWithChildren) {
  const {session} = useRouteContext({from: '/$workspace'})

  const props = useMemo(() => {
    return {
      storageKey: 'localy',
      cacheURL: new URL('/zero', location.origin).toString(),
      userID: session.user.id,
      schema,
      mutators,
      context: session,
      onStorageFailure: notifyStorageFailure,
    } as const
  }, [session])

  return <ZProvider {...props}>{children}</ZProvider>
}

function notifyStorageFailure() {
  toast.warning("Offline storage isn't available, so changes won't persist across reloads until it is.")
}
