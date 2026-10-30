import {createFileRoute, Outlet} from '@tanstack/react-router'

import {SettingsSidebar} from '#/components/layout/settings-sidebar.tsx'
import {SidebarInset, SidebarProvider} from '#/components/ui/sidebar.tsx'

export const Route = createFileRoute('/$workspace/settings')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SidebarProvider>
      <SettingsSidebar />
      <SidebarInset>
        <main className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
