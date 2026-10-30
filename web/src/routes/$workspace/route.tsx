import {createFileRoute, Outlet, useRouterState} from '@tanstack/react-router'
import type {UserAuthContext} from 'server/zero/schema'

import {createProjectDialog} from '#/components/features/projects/create-project-dialog'
import {HeaderActionsProvider} from '#/components/layout/header-actions.tsx'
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
            <HeaderActionsProvider>
              <WorkspaceNavbar />

              <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <Outlet />
              </main>
            </HeaderActionsProvider>
            <createProjectDialog.Viewport />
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
