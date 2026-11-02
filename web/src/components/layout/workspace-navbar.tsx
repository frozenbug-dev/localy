import {HeaderActionsSlot} from '#/components/layout/header-actions.tsx'
import {WorkspaceBreadcrumbs} from '#/components/layout/workspace-breadcrumbs.tsx'
import {Separator} from '#/components/ui/separator.tsx'
import {SidebarTrigger} from '#/components/ui/sidebar.tsx'

export function WorkspaceNavbar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      <Separator orientation="vertical" className="mr-1.5 self-center data-[orientation=vertical]:h-4" />
      <WorkspaceBreadcrumbs />
      <HeaderActionsSlot />
    </header>
  )
}
