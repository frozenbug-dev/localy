import {createFileRoute, Link, useNavigate, useRouteContext, useSearch} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {ProviderSignIn} from '#/components/features/auth/provider-sign-in'
import {useAppForm, useFormErrors} from '#/components/form'
import {AuthPageFooter, AuthPageHeader} from '#/components/layout/auth-shell'
import {toApiError} from '#/lib/api/api-error'
import {authClient} from '#/lib/auth/client'
import {isAuthMethodEnabled} from '#/lib/runtime-config'

export const Route = createFileRoute('/auth/')({
  component: RouteComponent,
})

function RouteComponent() {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {auth} = useRouteContext({from: '/auth'})
  const {redirect} = useSearch({from: '/auth'})
  const navigate = useNavigate()

  const form = useAppForm({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onSubmit: z.object({
        email: z.email(),
        password: z.string().min(8),
      }),
    },
    async onSubmit({value, formApi}) {
      const {data, error} = await authClient.signIn.email({
        email: value.email,
        password: value.password,
      })

      if (error) {
        return forwardErrorToForm(formApi)(toApiError(error))
      }

      // Signing in for an MCP client: better-auth answers with the next step of its OAuth authorization.
      if (data.redirect && data.url) {
        window.location.href = data.url
        return
      }

      auth.send({type: 'LOGIN'})
      await waitFor(auth, s => !s.matches('checking'))

      const snapshot = auth.getSnapshot()
      const session = snapshot.context.session

      if (snapshot.matches('authenticated') && session?.role === 'admin') {
        void navigate({to: '/admin'})
      } else if (snapshot.matches('authenticated') && session?.role === 'user') {
        void navigate({to: redirect ?? '/$workspace', params: {workspace: session.organization.slug}})
      }
    },
  })

  return (
    <>
      <AuthPageHeader title="Welcome back" description="Sign in to your Localy account." />

      <ProviderSignIn callbackURL={redirect || '/'} />

      {isAuthMethodEnabled('email') && (
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          className="flex flex-col gap-y-4"
        >
          <form.AppForm>
            <form.AppField name="email">
              {field => (
                <field.TextField
                  type="email"
                  label="Email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  autoFocus
                />
              )}
            </form.AppField>
            <form.AppField name="password">
              {field => <field.TextField type="password" label="Password" autoComplete="current-password" />}
            </form.AppField>

            <form.FormError />

            <form.SubmitButton>Sign in</form.SubmitButton>
          </form.AppForm>
        </form>
      )}

      <AuthPageFooter>
        No account yet?{' '}
        <Link to="/auth/register" search={{redirect}} className="font-medium text-foreground hover:underline">
          Create one
        </Link>
      </AuthPageFooter>
    </>
  )
}
