import {createFileRoute, Outlet, redirect} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {AuthShell} from '#/components/layout/auth-shell'

export const Route = createFileRoute('/auth')({
  component: RouteComponent,
  // Loose: MCP clients' OAuth authorization arrives here with its own (signed) query parameters,
  // which the sign-in request sends back to better-auth.
  validateSearch: z.looseObject({
    redirect: z.string().optional(),
  }),
  beforeLoad: async ({context, search, location}) => {
    if (context.auth.getSnapshot().matches('checking')) {
      await waitFor(context.auth, s => !s.matches('checking'))
    }

    const snapshot = context.auth.getSnapshot()

    if (snapshot.matches('needsWorkspace')) {
      throw redirect({to: '/start', search: {redirect: search.redirect}})
    }

    if (snapshot.matches('needsOnboarding')) {
      throw redirect({to: '/new'})
    }

    if (snapshot.matches('needsVerification') && !location.pathname.startsWith('/auth/verify')) {
      throw redirect({to: '/auth/verify', search: {redirect: search.redirect}})
    }
  },
})

function RouteComponent() {
  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  )
}
