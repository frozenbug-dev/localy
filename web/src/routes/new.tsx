import {createFileRoute, redirect, useNavigate} from '@tanstack/react-router'
import slugify from 'slugify'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {SignedInAs} from '#/components/features/auth/signed-in-as'
import {useAppForm, useFormErrors} from '#/components/form'
import {AuthPageFooter, AuthPageHeader, AuthShell} from '#/components/layout/auth-shell'
import {authClient} from '#/lib/auth/client'

export const Route = createFileRoute('/new')({
  component: RouteComponent,
  // /start is for users who don't yet have a workspace.
  // Admins shouldn't be here, and users who already have a workspace shouldn't either.
  beforeLoad: async ({context, location}) => {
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

    if (snapshot.matches('authenticated') && session?.role === 'user') {
      throw redirect({to: '/$workspace', params: {workspace: session.organization.slug}})
    }
  },
})

function RouteComponent() {
  const {auth} = Route.useRouteContext()
  const navigate = useNavigate()

  const {formElement, forwardErrorToForm} = useFormErrors()

  const form = useAppForm({
    defaultValues: {
      name: '',
      slug: '',
    },
    validators: {
      onSubmit: z.object({
        name: z.string().trim().nonempty('Give your workspace a name.'),
        slug: z.string().nonempty('Choose a URL for your workspace.'),
      }),
    },
    async onSubmit({value, formApi}) {
      const {error, data} = await authClient.organization.create({
        name: value.name,
        slug: value.slug,
        keepCurrentActiveOrganization: false,
      })

      if (error) {
        return forwardErrorToForm(formApi)(error)
      }

      auth.send({type: 'REFRESH'})
      await waitFor(auth, s => !s.matches('checking'))

      const snapshot = auth.getSnapshot()
      if (snapshot.matches('authenticated')) {
        void navigate({to: '/$workspace', params: {workspace: data!.slug}})
      }
    },
  })

  return (
    <AuthShell>
      <AuthPageHeader
        title="Create your workspace"
        description="A workspace holds your team's projects and translations. You can invite people once it's ready."
      />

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
          <form.AppField
            name="name"
            listeners={{
              onChange: ({value}) =>
                form.setFieldValue('slug', slugify(value, {lower: true, trim: true, replacement: '-', strict: true})),
            }}
          >
            {field => (
              <field.TextField label="Workspace name" placeholder="Acme Inc." autoComplete="organization" autoFocus />
            )}
          </form.AppField>
          <form.AppField name="slug">
            {field => (
              <field.SlugField
                label="URL"
                prefix={`${window.location.host}/`}
                placeholder="acme"
                helpText="The address your team opens the workspace at."
              />
            )}
          </form.AppField>

          <form.FormError />

          <form.SubmitButton>Create workspace</form.SubmitButton>
        </form.AppForm>
      </form>

      <AuthPageFooter>
        <SignedInAs />
      </AuthPageFooter>
    </AuthShell>
  )
}
