import {Home01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link, useParams} from '@tanstack/react-router'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '#/components/ui/sidebar.tsx'

import {SettingsMenu} from './workspace-sidebar/settings-menu.tsx'

export function WorkspaceSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  const {workspace} = useParams({from: '/$workspace'})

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
            <SidebarMenuItem>
              <SidebarMenuButton render={<Link to="/$workspace" params={{workspace}} />} className="font-medium">
                <HugeiconsIcon icon={Home01Icon} strokeWidth={2} className="size-4" />
                Home
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
