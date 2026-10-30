import {createFileRoute, Outlet, useRouterState} from '@tanstack/react-router'
import type {UserAuthContext} from 'server/zero/schema'

import {WorkspaceNavbar} from '#/components/layout/workspace-navbar.tsx'
import {WorkspaceSidebar} from '#/components/layout/workspace-sidebar.tsx'
import {SidebarInset, SidebarProvider} from '#/components/ui/sidebar.tsx'
import {requireAuth} from '#/lib/auth/guard'
import {ZeroProvider} from '#/lib/zero/provider'

export const Route = createFileRoute('/$workspace')({
  component: RouteComponent,
  beforeLoad: async ({context, location}) => {
    const result = await requireAuth(context.auth, {
      require: 'user',
      redirectTo: location.href,
    })
    return result as {session: UserAuthContext}
  },
})

function WorkspaceContent() {
  const routerState = useRouterState()
  const isSettings = routerState.matches.some(
    m => m.routeId === '/$workspace/settings' || m.routeId.startsWith('/$workspace/settings/')
  )

  return (
    <>
      {isSettings ? (
        <Outlet />
      ) : (
        <SidebarProvider>
          <WorkspaceSidebar />
          <SidebarInset>
            <WorkspaceNavbar />

            <main className="flex flex-1 flex-col gap-4 overflow-hidden">
              <Outlet />
            </main>
          </SidebarInset>
        </SidebarProvider>
      )}
    </>
  )
}

function RouteComponent() {
  return (
    <ZeroProvider>
      <WorkspaceContent />
    </ZeroProvider>
  )
}
