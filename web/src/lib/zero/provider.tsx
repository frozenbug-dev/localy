import {ZeroProvider as ZProvider} from '@rocicorp/zero/react'
import {useRouteContext} from '@tanstack/react-router'
import {useMemo, type PropsWithChildren} from 'react'
import {mutators} from 'server/zero/mutators'
import {schema} from 'server/zero/schema'

export function ZeroProvider({children}: PropsWithChildren) {
  const {session} = useRouteContext({from: '/$workspace'})

  const props = useMemo(() => {
    return {
      storageKey: 'skeleton',
      cacheURL: new URL('/zero', location.origin).toString(),
      userID: session.user.id,
      schema,
      mutators,
      context: session,
    } as const
  }, [session])

  return <ZProvider {...props}>{children}</ZProvider>
}
