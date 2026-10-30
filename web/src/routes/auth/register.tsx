import {createFileRoute, Link, useRouteContext} from '@tanstack/react-router'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {Card, CardContent} from '#/components/ui/card'
import {authClient} from '#/lib/auth/client'

export const Route = createFileRoute('/auth/register')({
  component: RouteComponent,
})

function RouteComponent() {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {auth} = useRouteContext({from: '/auth'})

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
        return forwardErrorToForm(formApi)(error)
      }

      auth.send({type: 'NEEDS_VERIFICATION', email: value.email})
    },
  })

  return (
    <div className="space-y-8">
      <Card>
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
              <form.AppField name="name">
                {field => <field.TextField label="Your name" placeholder="Jack Sparrow" autoFocus />}
              </form.AppField>

              <form.AppField name="email">
                {field => <field.TextField type="email" label="Email" placeholder="jack@blackpearl.ship" />}
              </form.AppField>

              <form.AppField name="password">
                {field => <field.TextField type="password" label="Password" />}
              </form.AppField>

              <form.FormError />

              <form.SubmitButton>Register</form.SubmitButton>
            </form.AppForm>
          </form>
        </CardContent>
      </Card>

      <div className="flex w-full justify-center gap-1 text-center">
        Have an account?
        <Link to="/auth">Log in</Link>
      </div>
    </div>
  )
}
