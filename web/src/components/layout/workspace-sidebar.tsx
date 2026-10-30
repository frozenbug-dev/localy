import {Add01Icon, Home01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useParams} from '@tanstack/react-router'

import {SidebarNavItem} from '#/components/blocks/sidebar/sidebar-nav-item.tsx'
import {createProjectDialog} from '#/components/features/projects/create-project-dialog'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from '#/components/ui/sidebar.tsx'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

import {ProjectsMenu} from './workspace-sidebar/projects-menu.tsx'
import {SettingsMenu} from './workspace-sidebar/settings-menu.tsx'

export function WorkspaceSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  const {workspace} = useParams({from: '/$workspace'})
  const canCreateProjects = useIsWorkspaceAdmin()

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SettingsMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarNavItem
              link={{to: '/$workspace', params: {workspace}, activeOptions: {exact: true}}}
              title="Home"
              icon={Home01Icon}
            />
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          {canCreateProjects && (
            <SidebarGroupAction title="New project" onClick={() => void createProjectDialog.open('create-project', {})}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              <span className="sr-only">New project</span>
            </SidebarGroupAction>
          )}
          <ProjectsMenu />
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
