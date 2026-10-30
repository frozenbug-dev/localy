import {createFileRoute, Outlet, redirect} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

export const Route = createFileRoute('/auth')({
  component: RouteComponent,
  validateSearch: z.object({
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
    <div className="flex min-h-svh w-full flex-col items-center justify-center">
      <h1 className="mb-16 text-2xl font-bold">Skeleton</h1>

      <main className="w-full max-w-md">
        <Outlet />
      </main>
    </div>
  )
}
