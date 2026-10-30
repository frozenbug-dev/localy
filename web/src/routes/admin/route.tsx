import {createFileRoute} from '@tanstack/react-router'

import {requireAuth} from '#/lib/auth/guard'

export const Route = createFileRoute('/admin')({
  component: RouteComponent,
  beforeLoad: async ({context, location}) => {
    return requireAuth(context.auth, {
      require: 'admin',
      redirectTo: location.href,
    })
  },
})

function RouteComponent() {
  return <div>Hello "/admin"!</div>
}
