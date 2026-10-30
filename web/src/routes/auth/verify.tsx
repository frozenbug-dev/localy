import {useMutation} from '@tanstack/react-query'
import {createFileRoute, redirect, useRouteContext} from '@tanstack/react-router'
import {useSelector} from '@xstate/react'
import {useEffect, useState} from 'react'
import {waitFor} from 'xstate'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {Card, CardContent, CardHeader, CardTitle} from '#/components/ui/card'
import {authClient} from '#/lib/auth/client'

export const Route = createFileRoute('/auth/verify')({
  component: RouteComponent,
  validateSearch: z.object({
    redirect: z.string().optional(),
  }),
  beforeLoad: async ({context, search}) => {
    if (context.auth.getSnapshot().matches('checking')) {
      await waitFor(context.auth, s => !s.matches('checking'))
    }

    const snapshot = context.auth.getSnapshot()

    if (snapshot.matches('needsWorkspace')) {
      throw redirect({to: '/start', search: {redirect: search.redirect}})
    }

    if (snapshot.matches('unauthenticated')) {
      throw redirect({to: '/auth'})
    }
  },
})

function RouteComponent() {
  const {auth} = useRouteContext({from: '/auth'})
  const pendingEmail = useSelector(auth, s => s.context.pendingEmail)

  const {formElement, forwardErrorToForm} = useFormErrors()

  const form = useAppForm({
    defaultValues: {
      otp: '',
    },
    validators: {
      onSubmit: z.object({
        otp: z.string().length(6),
      }),
    },
    async onSubmit({value, formApi}) {
      const {error} = await authClient.emailOtp.verifyEmail({
        email: pendingEmail!,
        otp: value.otp,
      })

      if (error) {
        return forwardErrorToForm(formApi)(error.message || 'Invalid verification code')
      }

      auth.send({type: 'LOGIN'})
    },
  })

  const [cooldown, setCooldown] = useState(60)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown(c => c - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  const resend = useMutation({
    mutationFn: async () => {
      const {error} = await authClient.emailOtp.sendVerificationOtp({
        email: pendingEmail!,
        type: 'email-verification',
      })
      if (error) throw new Error(error.message || 'Failed to resend code')
    },
    onError: err => {
      forwardErrorToForm(form)(err)
    },
    onSuccess: () => {
      setCooldown(60)
    },
  })

  const handleResend = () => {
    resend.mutate()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">Enter the 6-digit code sent to {pendingEmail}</p>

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
            <form.AppField name="otp">
              {field => <field.TextField label="Verification code" maxLength={6} />}
            </form.AppField>

            <form.FormError />

            <form.SubmitButton>Verify</form.SubmitButton>
          </form.AppForm>

          <button
            type="button"
            onClick={handleResend}
            disabled={resend.isPending || cooldown > 0}
            className="text-sm text-primary underline disabled:no-underline disabled:opacity-50"
          >
            {resend.isPending ? 'Sending...' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
          </button>
        </form>
      </CardContent>
    </Card>
  )
}
