import {BriefcaseBusiness, ChevronRight} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useMutation, useQueryClient} from '@tanstack/react-query'
import {createFileRoute, redirect} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {Card, CardContent, CardHeader, CardTitle} from '#/components/ui/card'
import {Item, ItemActions, ItemContent, ItemMedia, ItemTitle} from '#/components/ui/item'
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
      throw redirect({to: '/$workspace', params: {workspace: session.organization.slug}})
    }

    return session!
  },
})

function RouteComponent() {
  const {auth} = Route.useRouteContext()
  const queryClient = useQueryClient()
  const {workspaces} = useWorkspaces()
  const {invitations} = useMyInvitations()
  const {invite} = Route.useSearch()

  const {mutate: setActive} = useMutation({
    mutationFn: async (id: string) => {
      const {data, error} = await authClient.organization.setActive({
        organizationId: id,
      })
      if (error) throw error
      return data
    },
    onSuccess() {
      auth.send({type: 'REFRESH'})
    },
  })

  const {mutate: acceptInvitation} = useMutation({
    mutationFn: async (invitationId: string) => {
      const {data, error} = await authClient.organization.acceptInvitation({invitationId})
      if (error) throw error
      return data
    },
    onSuccess({member}) {
      void queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
      void queryClient.invalidateQueries({queryKey: queries.workspaces.all.queryKey})
      if (member) {
        setActive(member.organizationId)
      } else {
        auth.send({type: 'REFRESH'})
      }
    },
  })

  return (
    <div className="w-full min-h-svh flex items-center justify-center">
      <div className="max-w-sm w-full">
        <Card>
          <CardHeader>
            <CardTitle>Workspaces</CardTitle>
          </CardHeader>

          <CardContent>
            {Boolean(invitations?.length) && (
              <>
                <p>Invitations</p>
                {invitations!.map(invitation => (
                  <Item
                    key={invitation.id}
                    variant="outline"
                    size="sm"
                    className={invitation.id === invite ? 'border-primary' : undefined}
                    render={props => (
                      <button {...props} type="button" onClick={() => acceptInvitation(invitation.id)} />
                    )}
                  >
                    <ItemMedia>
                      <HugeiconsIcon icon={BriefcaseBusiness} className="size-5" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{invitation.organizationName}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <HugeiconsIcon icon={ChevronRight} className="size-4" />
                    </ItemActions>
                  </Item>
                ))}
              </>
            )}

            {Boolean(workspaces?.length) && (
              <>
                <p>My workspaces</p>
                {workspaces!.map(workspace => (
                  <Item
                    key={workspace.id}
                    variant="outline"
                    size="sm"
                    render={props => <button {...props} type="button" onClick={() => setActive(workspace.id)} />}
                  >
                    <ItemMedia>
                      <HugeiconsIcon icon={BriefcaseBusiness} className="size-5" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{workspace.name}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <HugeiconsIcon icon={ChevronRight} className="size-4" />
                    </ItemActions>
                  </Item>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
