import {createFileRoute, Link, useRouteContext, useSearch} from '@tanstack/react-router'
import * as z from 'zod'

import {ProviderSignIn} from '#/components/features/auth/provider-sign-in'
import {useAppForm, useFormErrors} from '#/components/form'
import {AuthPageFooter, AuthPageHeader} from '#/components/layout/auth-shell'
import {toApiError} from '#/lib/api/api-error'
import {authClient} from '#/lib/auth/client'
import {isAuthMethodEnabled} from '#/lib/runtime-config'

export const Route = createFileRoute('/auth/register')({
  component: RouteComponent,
})

function RouteComponent() {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {auth} = useRouteContext({from: '/auth'})
  const {redirect} = useSearch({from: '/auth'})

  const form = useAppForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
    validators: {
      onSubmit: z.object({
        name: z.string().nonempty(),
        email: z.email(),
        password: z.string().min(8),
      }),
    },
    async onSubmit({value, formApi}) {
      const {error} = await authClient.signUp.email({
        name: value.name,
        email: value.email,
        password: value.password,
      })

      if (error) {
        return forwardErrorToForm(formApi)(toApiError(error))
      }

      auth.send({type: 'NEEDS_VERIFICATION', email: value.email})
    },
  })

  return (
    <>
      <AuthPageHeader title="Create your account" description="Start translating with your team in minutes." />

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
            <form.AppField name="name">
              {field => <field.TextField label="Your name" placeholder="Jane Doe" autoComplete="name" autoFocus />}
            </form.AppField>

            <form.AppField name="email">
              {field => (
                <field.TextField type="email" label="Email" placeholder="jane@company.com" autoComplete="email" />
              )}
            </form.AppField>

            <form.AppField name="password">
              {field => (
                <field.TextField
                  type="password"
                  label="Password"
                  helpText="At least 8 characters."
                  autoComplete="new-password"
                />
              )}
            </form.AppField>

            <form.FormError />

            <form.SubmitButton>Create account</form.SubmitButton>
          </form.AppForm>
        </form>
      )}

      <AuthPageFooter>
        Already have an account?{' '}
        <Link to="/auth" search={{redirect}} className="font-medium text-foreground hover:underline">
          Sign in
        </Link>
      </AuthPageFooter>
    </>
  )
}
