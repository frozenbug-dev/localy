import {HeaderActionsSlot} from '#/components/layout/header-actions.tsx'
import {WorkspaceBreadcrumbs} from '#/components/layout/workspace-breadcrumbs.tsx'
import {Separator} from '#/components/ui/separator.tsx'
import {SidebarTrigger} from '#/components/ui/sidebar.tsx'

export function WorkspaceNavbar() {
  return (
    <header className="border-border flex h-12 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <div>
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      </div>
      <WorkspaceBreadcrumbs />
      <HeaderActionsSlot />
    </header>
  )
}
