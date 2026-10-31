import {QueryClientProvider} from '@tanstack/react-query'
import {RouterProvider, createRouter, type NavigateOptions, type ToOptions} from '@tanstack/react-router'
import {ThemeProvider} from 'next-themes'
import {StrictMode, Suspense} from 'react'
import {RouterProvider as AriaRouterProvider} from 'react-aria-components'
import ReactDOM from 'react-dom/client'
import {createActor} from 'xstate'

import {client} from '#/lib/api-sdk/client.gen'

import {authMachine} from './lib/auth/machine'
import type {RouterContext} from './lib/context'
import {queryClient} from './lib/tanstack-query'
import {routeTree} from './routeTree.gen'

client.setConfig({
  credentials: 'include',
  baseUrl: location.origin,
})

const authActor = createActor(authMachine).start()

const router = createRouter({
  routeTree,
  defaultPreload: false,
  scrollRestoration: true,
  context: {auth: authActor, queryClient} as RouterContext,
})

authActor.subscribe(() => {
  void router.invalidate()
})

const rootElement = document.getElementById('app')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <Suspense fallback={null}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <AriaRouterProvider
              navigate={(to, options) => router.navigate({...options, to: to as ToOptions['to']})}
              useHref={to => router.buildLocation({to: to as ToOptions['to']}).href}
            >
              <RouterProvider router={router} />
            </AriaRouterProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </Suspense>
    </StrictMode>
  )
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Lets react-aria links (`<MenuItem href>`, `<Link href>`) navigate through TanStack Router.
declare module 'react-aria-components' {
  interface RouterConfig {
    href: ToOptions['to'] | (string & {})
    routerOptions: Omit<NavigateOptions, keyof ToOptions>
  }
}
