import {ArrowLeft01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useNavigate, useParams} from '@tanstack/react-router'

import {SidebarNavItem} from '#/components/blocks/sidebar/sidebar-nav-item.tsx'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '#/components/ui/sidebar.tsx'

export function SettingsSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  const {workspace} = useParams({from: '/$workspace'})
  const navigate = useNavigate()

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => navigate({to: '/$workspace', params: {workspace}})}
              className="font-medium"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
              Settings
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarNavItem to={`/${workspace}/settings/profile`} title="Profile" />
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarNavItem to={`/${workspace}/settings/members`} title="Members" />
            <SidebarNavItem to={`/${workspace}/settings/sso`} title="SSO" />
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
