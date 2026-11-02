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
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

export function SettingsSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  const {workspace} = useParams({from: '/$workspace'})
  const navigate = useNavigate()
  const isAdmin = useIsWorkspaceAdmin()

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
            <SidebarNavItem link={{to: '/$workspace/settings/profile', params: {workspace}}} title="Profile" />
            <SidebarNavItem link={{to: '/$workspace/settings/security', params: {workspace}}} title="Security" />
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarNavItem link={{to: '/$workspace/settings/members', params: {workspace}}} title="Members" />
            {isAdmin && <SidebarNavItem link={{to: '/$workspace/settings/sso', params: {workspace}}} title="SSO" />}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
