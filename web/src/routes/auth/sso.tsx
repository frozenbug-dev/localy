import {createFileRoute, Link, redirect, useSearch} from '@tanstack/react-router'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {AuthPageFooter, AuthPageHeader} from '#/components/layout/auth-shell'
import {Alert, AlertDescription} from '#/components/ui/alert'
import {toApiError} from '#/lib/api/api-error'
import {authClient} from '#/lib/auth/client'
import {isAuthMethodEnabled} from '#/lib/runtime-config'

const SSO_ERROR_PARAMS = ['error', 'error_description']

export const Route = createFileRoute('/auth/sso')({
  component: RouteComponent,
  // Loose, like `/auth`: an MCP client's signed OAuth query has to survive. Failed sign-ins come
  // back from the identity provider with `error` and `error_description`.
  validateSearch: z.looseObject({
    error: z.string().optional(),
    error_description: z.string().optional(),
  }),
  beforeLoad() {
    if (!isAuthMethodEnabled('sso')) throw redirect({to: '/auth'})
  },
})

function RouteComponent() {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {redirect: redirectTo} = useSearch({from: '/auth'})
  const {error, error_description: errorDescription} = Route.useSearch()

  const form = useAppForm({
    defaultValues: {
      email: '',
    },
    validators: {
      onSubmit: z.object({
        email: z.email(),
      }),
    },
    async onSubmit({value, formApi}) {
      // On success better-auth's client follows the returned URL to the workspace's identity provider.
      const {error} = await authClient.signIn.sso({
        email: value.email,
        callbackURL: redirectTo || '/',
        errorCallbackURL: currentUrlWithoutSsoError(),
      })

      if (error) {
        return forwardErrorToForm(formApi)(toApiError(error))
      }
    },
  })

  return (
    <>
      <AuthPageHeader
        title="Sign in with SSO"
        description="Enter your work email and we'll send you to your company's sign-in page."
      />

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{errorDescription || 'Signing in with SSO failed. Please try again.'}</AlertDescription>
        </Alert>
      )}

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
                label="Work email"
                placeholder="you@company.com"
                autoComplete="email"
                autoFocus
              />
            )}
          </form.AppField>

          <form.FormError />

          <form.SubmitButton>Continue</form.SubmitButton>
        </form.AppForm>
      </form>

      <AuthPageFooter>
        <Link to="/auth" search={withoutSsoError} className="font-medium text-foreground hover:underline">
          Back to sign in
        </Link>
      </AuthPageFooter>
    </>
  )
}

/** Where the identity provider sends failed sign-ins: back here, keeping the redirect and OAuth query. */
function currentUrlWithoutSsoError() {
  const search = new URLSearchParams(window.location.search)
  for (const param of SSO_ERROR_PARAMS) search.delete(param)
  const query = search.toString()
  return query ? `${window.location.pathname}?${query}` : window.location.pathname
}

function withoutSsoError<Search extends Record<string, unknown>>(search: Search) {
  return Object.fromEntries(Object.entries(search).filter(([param]) => !SSO_ERROR_PARAMS.includes(param)))
}
