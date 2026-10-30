import {createFileRoute, redirect, useNavigate} from '@tanstack/react-router'
import slugify from 'slugify'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '#/components/ui/card'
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
        name: z.string().nonempty(),
        slug: z.string().nonempty(),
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
    <div className="w-full min-h-svh flex items-center justify-center">
      <div className="max-w-sm w-full">
        <Card>
          <CardHeader>
            <CardTitle>Welcome!</CardTitle>
            <CardDescription>Name your first workspace.</CardDescription>
          </CardHeader>

          <CardContent>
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
                      form.setFieldValue('slug', slugify(value, {lower: true, trim: true, replacement: '-'})),
                  }}
                >
                  {field => <field.TextField label="Name" placeholder="Acme Inc." />}
                </form.AppField>
                <form.AppField name="slug">
                  {field => <field.TextField label="Slug" placeholder="acme" />}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton>Continue</form.SubmitButton>
              </form.AppForm>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
