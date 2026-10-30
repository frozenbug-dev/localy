import type {AuthContext} from 'server/zero/schema'
import {setup, assign, fromPromise} from 'xstate'

import {authClient} from './client'

type SessionResult =
  | {kind: 'authenticated'; session: AuthContext}
  | {kind: 'noMembership'}
  | {kind: 'noSession'}
  | {kind: 'noOrganizations'}
  | {kind: 'needsVerification'; email: string}

const authMachineBase = setup({
  types: {
    context: {} as {
      session: AuthContext | null
      pendingEmail: string | null
      error: string | null
    },
    events: {} as {type: 'LOGIN'} | {type: 'LOGOUT'} | {type: 'REFRESH'} | {type: 'NEEDS_VERIFICATION'; email: string},
  },
  actors: {
    checkSession: fromPromise<SessionResult>(async () => {
      const {data: session} = await authClient.getSession()

      if (!session) return {kind: 'noSession'}

      if (session.user.emailVerified === false) {
        return {kind: 'needsVerification', email: session.user.email}
      }

      // Admins never need a workspace/membership.
      if (session.user.role === 'admin') {
        return {
          kind: 'authenticated',
          session: {
            role: 'admin',
            user: {id: session.user.id, email: session.user.email},
          },
        }
      }

      const {data: organizations} = await authClient.organization.list()
      if (!organizations?.length) {
        const {data: invitations} = await authClient.organization.listUserInvitations()
        if (invitations?.length) return {kind: 'noMembership'}
        return {kind: 'noOrganizations'}
      }

      const [{data: membership}, {data: organization}] = await Promise.all([
        authClient.organization.getActiveMember(),
        authClient.organization.getFullOrganization(),
      ])
      if (!membership || !organization) return {kind: 'noMembership'}

      return {
        kind: 'authenticated',
        session: {
          role: 'user',
          user: {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            username: session.user.username || session.user.name,
          },
          organization: {
            id: organization!.id,
            role: membership.role,
            slug: organization!.slug,
          },
        },
      }
    }),
    signOut: fromPromise<void>(async () => {
      await authClient.signOut()
    }),
  },
})

export const authMachine = authMachineBase.createMachine({
  id: 'auth',
  initial: 'checking',
  context: {session: null, pendingEmail: null, error: null},
  states: {
    checking: {
      invoke: {
        src: 'checkSession',
        onDone: [
          {
            target: 'authenticated',
            guard: ({event}) => event.output.kind === 'authenticated',
            actions: assign({
              session: ({event}) => (event.output.kind === 'authenticated' ? event.output.session : null),
            }),
          },
          {
            target: 'needsWorkspace',
            guard: ({event}) => event.output.kind === 'noMembership',
            actions: assign({session: () => null}),
          },
          {
            target: 'needsOnboarding',
            guard: ({event}) => event.output.kind === 'noOrganizations',
            actions: assign({session: () => null}),
          },
          {
            target: 'needsVerification',
            guard: ({event}) => event.output.kind === 'needsVerification',
            actions: assign({
              session: () => null,
              pendingEmail: ({event}) => (event.output.kind === 'needsVerification' ? event.output.email : null),
            }),
          },
          {
            target: 'unauthenticated',
            actions: assign({session: () => null}),
          },
        ],
        onError: {
          target: 'unauthenticated',
          actions: assign({
            session: () => null,
            error: ({event}) => String(event.error),
          }),
        },
      },
    },
    authenticated: {
      on: {
        LOGOUT: {target: 'loggingOut'},
        REFRESH: {target: 'checking'},
      },
    },
    needsWorkspace: {
      on: {
        LOGOUT: {target: 'loggingOut'},
        REFRESH: {target: 'checking'},
      },
    },
    needsOnboarding: {
      on: {
        LOGOUT: {target: 'loggingOut'},
        REFRESH: {target: 'checking'},
      },
    },
    unauthenticated: {
      on: {
        LOGIN: {target: 'checking'},
        NEEDS_VERIFICATION: {
          target: 'needsVerification',
          actions: assign({
            pendingEmail: ({event}) => event.email,
            error: () => null,
          }),
        },
      },
    },
    needsVerification: {
      on: {
        LOGIN: {target: 'checking'},
        LOGOUT: {target: 'loggingOut'},
      },
    },
    loggingOut: {
      invoke: {
        src: 'signOut',
        onDone: {
          target: 'unauthenticated',
          actions: assign({
            session: () => null,
            pendingEmail: () => null,
            error: () => null,
          }),
        },
        onError: {
          target: 'unauthenticated',
          actions: assign({
            session: () => null,
            pendingEmail: () => null,
            error: ({event}) => String(event.error),
          }),
        },
      },
    },
  },
})
