import {createFileRoute, redirect} from '@tanstack/react-router'
import {waitFor} from 'xstate'

export const Route = createFileRoute('/')({
  component: Home,
  async beforeLoad({context}) {
    if (context.auth.getSnapshot().matches('checking')) {
      await waitFor(context.auth, s => !s.matches('checking'), {timeout: 5000})
    }
    const snapshot = context.auth.getSnapshot()
    const session = snapshot.context.session

    if (snapshot.matches('authenticated') && session) {
      if (session.role === 'admin') {
        throw redirect({to: '/admin'})
      } else {
        throw redirect({to: '/$workspace', params: {workspace: session.organization.slug}})
      }
    }

    throw redirect({to: '/auth'})
  },
})

function Home() {
  return <></>
}
