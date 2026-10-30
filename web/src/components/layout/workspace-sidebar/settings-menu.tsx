import {AccountSetting01Icon, Add01Icon, Login01Icon, Logout01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useMutation, useQuery} from '@tanstack/react-query'
import {Link, useRouteContext} from '@tanstack/react-router'

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu.tsx'
import {SidebarMenuButton} from '#/components/ui/sidebar.tsx'
import {queries} from '#/lib/api/keys'
import {useWorkspaces} from '#/lib/api/workspaces'
import {authClient} from '#/lib/auth/client'

import {ThemeMenu} from './theme-menu.tsx'

function OrgSwitcher() {
  const {session} = useRouteContext({from: '/$workspace'})
  const {workspaces} = useWorkspaces()

  const {data: sessions} = useQuery({
    ...queries.devices.sessions,
    queryFn: async () => {
      const {data, error} = await authClient.multiSession.listDeviceSessions()
      if (error) throw error
      return data
    },
  })

  const {mutate: setActive} = useMutation({
    mutationFn: async ({id, slug}: {id: string; slug: string}) => {
      const {data, error} = await authClient.organization.setActive({organizationId: id})
      if (error) throw error
      return {data, slug}
    },
    onSuccess: ({slug}) => {
      window.location.href = `/${slug}`
    },
  })

  const currentOrgId = session.organization.id
  const otherSessions = sessions?.filter(s => s.user.id !== session.user.id)

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>Switch Workspace</DropdownMenuSubTrigger>

      <DropdownMenuSubContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{session.user.email}</DropdownMenuLabel>
          {workspaces?.map(workspace => (
            <DropdownMenuCheckboxItem
              key={workspace.id}
              checked={workspace.id === currentOrgId}
              onCheckedChange={() => {
                if (workspace.id !== currentOrgId) {
                  setActive({id: workspace.id, slug: workspace.slug})
                }
              }}
            >
              {workspace.name}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>

        {otherSessions && otherSessions.length > 0 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Other sessions</DropdownMenuLabel>
            {otherSessions.map(s => (
              <DropdownMenuGroup key={s.session.id}>
                <DropdownMenuLabel className="text-xs font-normal">{s.user.email}</DropdownMenuLabel>
              </DropdownMenuGroup>
            ))}
          </>
        ) : null}
        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link to="/new" />}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
          Create / Join Workspace
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link to="/auth" />}>
          <HugeiconsIcon icon={Login01Icon} strokeWidth={2} className="size-4" />
          Login into another account
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

export function SettingsMenu() {
  const {session} = useRouteContext({from: '/$workspace'})

  const {mutate: signOut} = useMutation({
    mutationFn: async () => {
      const {data, error} = await authClient.signOut()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      window.location.href = '/auth'
    },
    onError: error => {
      console.error(error)
    },
  })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton className="h-auto! py-2!" />}>
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(session.organization.slug)}&background=random&size=200`}
          className="size-5 rounded-full"
        />
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-medium">{session.organization.slug}</span>
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" side="right" sideOffset={12} align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to="/$workspace/settings" params={{workspace: session.organization.slug}} />}>
            <HugeiconsIcon icon={AccountSetting01Icon} strokeWidth={2} className="size-4" />
            Settings
          </DropdownMenuItem>
          <ThemeMenu />
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <OrgSwitcher />

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} className="size-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
