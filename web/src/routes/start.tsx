import {useMutation, useQueryClient} from '@tanstack/react-query'
import {createFileRoute, redirect} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {SignedInAs} from '#/components/features/auth/signed-in-as'
import {WorkspacePicker} from '#/components/features/onboarding/workspace-picker'
import {AuthPageFooter, AuthPageHeader, AuthShell} from '#/components/layout/auth-shell'
import {Spinner} from '#/components/ui/spinner'
import {queries} from '#/lib/api/keys'
import {useMyInvitations, useWorkspaces} from '#/lib/api/workspaces'
import {authClient} from '#/lib/auth/client'

export const Route = createFileRoute('/start')({
  component: RouteComponent,
  validateSearch: z.object({
    invite: z.string().optional(),
    redirect: z.string().optional(),
  }),

  // /start is for users who don't yet have a workspace.
  // Admins shouldn't be here, and users who already have a workspace shouldn't either.
  beforeLoad: async ({context, location, search}) => {
    if (context.auth.getSnapshot().matches('checking')) {
      await waitFor(context.auth, s => !s.matches('checking'))
    }

    const snapshot = context.auth.getSnapshot()
    if (snapshot.matches('unauthenticated')) {
      throw redirect({to: '/auth', search: {redirect: location.href}})
    }

    const session = snapshot.context.session

    if (session?.role === 'admin') {
      throw redirect({to: '/admin'})
    }

    if (snapshot.matches('authenticated') && session?.role === 'user' && !search.invite) {
      const workspace = session.organization.slug
      if (search.redirect && isInsideWorkspace(search.redirect, workspace)) throw redirect({href: search.redirect})
      throw redirect({to: '/$workspace', params: {workspace}})
    }

    return session!
  },
})

/** Only paths of the chosen workspace, so the redirect can't send the user to another site. */
function isInsideWorkspace(path: string, workspace: string) {
  return path === `/${workspace}` || path.startsWith(`/${workspace}/`)
}

function RouteComponent() {
  const {auth} = Route.useRouteContext()
  const queryClient = useQueryClient()
  const {workspaces, isLoading: isLoadingWorkspaces} = useWorkspaces()
  const {invitations, isLoading: isLoadingInvitations} = useMyInvitations()
  const {invite} = Route.useSearch()

  const setActive = useMutation({
    mutationFn: async (id: string) => {
      const {data, error} = await authClient.organization.setActive({organizationId: id})
      if (error) throw error
      return data
    },
    onSuccess() {
      auth.send({type: 'REFRESH'})
    },
  })

  const acceptInvitation = useMutation({
    mutationFn: async (invitationId: string) => {
      const {data, error} = await authClient.organization.acceptInvitation({invitationId})
      if (error) throw error
      return data
    },
    onSuccess({member}) {
      void queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
      void queryClient.invalidateQueries({queryKey: queries.workspaces.all.queryKey})
      if (member) {
        setActive.mutate(member.organizationId)
      } else {
        auth.send({type: 'REFRESH'})
      }
    },
  })

  const pendingId = setActive.isPending
    ? setActive.variables
    : acceptInvitation.isPending
      ? acceptInvitation.variables
      : undefined

  return (
    <AuthShell>
      <AuthPageHeader
        title={invitations?.length ? "You're invited" : 'Choose a workspace'}
        description="Pick where you want to work. You can switch workspaces any time from the sidebar."
      />

      {isLoadingWorkspaces || isLoadingInvitations ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-5" />
        </div>
      ) : (
        <WorkspacePicker
          workspaces={workspaces ?? []}
          invitations={invitations ?? []}
          highlightedInvitationId={invite}
          pendingId={pendingId}
          onOpenWorkspace={workspaceId => setActive.mutate(workspaceId)}
          onAcceptInvitation={invitationId => acceptInvitation.mutate(invitationId)}
        />
      )}

      <AuthPageFooter>
        <SignedInAs />
      </AuthPageFooter>
    </AuthShell>
  )
}
