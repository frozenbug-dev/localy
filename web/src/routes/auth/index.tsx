import {GoogleIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {createFileRoute, Link, useNavigate, useRouteContext, useSearch} from '@tanstack/react-router'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {Button} from '#/components/ui/button'
import {Card, CardContent} from '#/components/ui/card'
import {Separator} from '#/components/ui/separator'
import {authClient} from '#/lib/auth/client'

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
      const {error} = await authClient.signIn.email({
        email: value.email,
        password: value.password,
      })

      if (error) {
        return forwardErrorToForm(formApi)(error)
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
    <div className="space-y-8">
      <Card>
        <CardContent>
          <div className="flex flex-col gap-y-8">
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  void authClient.signIn.social({
                    provider: 'google',
                    callbackURL: redirect || '/',
                  })
                }}
              >
                <HugeiconsIcon icon={GoogleIcon} />
                Sign in with Google
              </Button>
            </div>

            <div className="flex items-center gap-x-3">
              <Separator className="flex-1" />
              <span className="text-muted-foreground shrink-0 text-xs">or continue with email</span>
              <Separator className="flex-1" />
            </div>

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
                  {field => <field.TextField type="email" label="Email" autoFocus />}
                </form.AppField>
                <form.AppField name="password">
                  {field => <field.TextField type="password" label="Password" />}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton>Log in</form.SubmitButton>
              </form.AppForm>
            </form>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-y-4">
        <div className="flex w-full justify-center gap-1 text-center">
          No account? <Link to="/auth/register">Create one</Link>
        </div>
      </div>
    </div>
  )
}
