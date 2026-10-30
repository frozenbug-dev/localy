import '../styles.css'
import {TanStackDevtools} from '@tanstack/react-devtools'
import {formDevtoolsPlugin} from '@tanstack/react-form-devtools'
import {PacerDevtoolsPanel} from '@tanstack/react-pacer-devtools'
import {ReactQueryDevtoolsPanel} from '@tanstack/react-query-devtools'
import {Outlet, createRootRouteWithContext} from '@tanstack/react-router'
import {TanStackRouterDevtoolsPanel} from '@tanstack/react-router-devtools'

import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Toaster} from '#/components/ui/sonner'
import type {RouterContext} from '#/lib/context'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <Toaster />
      <confirmDialog.Viewport />

      <Outlet />

      <TanStackDevtools
        plugins={[
          {
            name: 'TanStack Query',
            render: <ReactQueryDevtoolsPanel />,
          },
          {
            name: 'TanStack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
          formDevtoolsPlugin(),
          {
            name: 'Pacer',
            render: <PacerDevtoolsPanel />,
          },
        ]}
      />
    </>
  )
}
