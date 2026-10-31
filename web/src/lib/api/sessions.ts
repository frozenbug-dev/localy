import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'

import {toApiError} from '#/lib/api/api-error'
import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

/**
 * The signed-in user's active sessions, this device first, then the most recently used.
 * better-auth only lists them for a session signed in within the last day (`session.freshAge`),
 * otherwise `needsFreshSignIn` is true.
 */
export function useSessions() {
  const {data, ...query} = useQuery({
    ...queries.sessions.all,
    async queryFn() {
      const [list, current] = await Promise.all([authClient.listSessions(), authClient.getSession()])
      if (list.error?.code === 'SESSION_NOT_FRESH') return null
      if (list.error) throw toApiError(list.error)

      const currentSessionId = current.data?.session.id
      return list.data
        .map(session => ({...session, isCurrent: session.id === currentSessionId}))
        .sort(
          (first, second) =>
            Number(second.isCurrent) - Number(first.isCurrent) ||
            new Date(second.updatedAt).getTime() - new Date(first.updatedAt).getTime()
        )
    },
  })

  return {sessions: data ?? undefined, needsFreshSignIn: data === null, ...query}
}

export type ActiveSession = NonNullable<ReturnType<typeof useSessions>['sessions']>[number]

/** Signs out of this browser, then loads `redirectTo` from scratch so no signed-in state lingers. */
export function useSignOut() {
  const {
    mutate: signOut,
    mutateAsync: signOutAsync,
    ...mutation
  } = useMutation({
    async mutationFn(_redirectTo: string) {
      const {error} = await authClient.signOut()
      if (error) throw toApiError(error)
    },
    onSuccess(_data, redirectTo) {
      window.location.href = redirectTo
    },
    retry: false,
  })

  return {signOut, signOutAsync, ...mutation}
}

/** Signs out and back in, so this browser gets a fresh session (instead of leaving the old one active). */
export function useSignInAgain() {
  const {signOut, ...mutation} = useSignOut()

  function signInAgain(options?: {onError?: (error: Error) => void}) {
    const returnTo = window.location.pathname + window.location.search
    signOut(`/auth?redirect=${encodeURIComponent(returnTo)}`, options)
  }

  return {signInAgain, ...mutation}
}

export function useRevokeSession() {
  const queryClient = useQueryClient()

  const {
    mutate: revokeSession,
    mutateAsync: revokeSessionAsync,
    ...mutation
  } = useMutation({
    async mutationFn(token: string) {
      const {error} = await authClient.revokeSession({token})
      if (error) throw toApiError(error)
    },
    async onSettled() {
      await queryClient.invalidateQueries({queryKey: queries.sessions.all.queryKey})
    },
    retry: false,
  })

  return {revokeSession, revokeSessionAsync, ...mutation}
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient()

  const {
    mutate: revokeOtherSessions,
    mutateAsync: revokeOtherSessionsAsync,
    ...mutation
  } = useMutation({
    async mutationFn() {
      const {error} = await authClient.revokeOtherSessions()
      if (error) throw toApiError(error)
    },
    async onSettled() {
      await queryClient.invalidateQueries({queryKey: queries.sessions.all.queryKey})
    },
    retry: false,
  })

  return {revokeOtherSessions, revokeOtherSessionsAsync, ...mutation}
}
