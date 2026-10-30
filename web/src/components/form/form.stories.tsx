import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {useState} from 'react'
import {Toaster, toast} from 'sonner'
import * as z from 'zod'

import {Button} from '#/components/ui/button'
import {Card, CardContent, CardHeader, CardTitle} from '#/components/ui/card'

import {useAppForm, useFormErrors} from './index'

const meta = {
  title: 'Form/Registration',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [submitted, setSubmitted] = useState(false)

    const form = useAppForm({
      defaultValues: {
        name: '',
        email: '',
        password: '',
      },
      validators: {
        onSubmit: z.object({
          name: z.string().min(1, 'Name is required'),
          email: z.email('Invalid email address'),
          password: z.string().min(8, 'Password must be at least 8 characters'),
        }),
      },
      onSubmit: () => {
        setSubmitted(true)
        toast.success('Account created successfully!')
      },
    })

    return (
      <>
        <Card className="w-96">
          <form.AppForm>
            <CardHeader>
              <CardTitle>Create Account</CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  void form.handleSubmit(e)
                }}
                noValidate
                className="flex flex-col gap-y-4"
              >
                <form.AppField name="name">
                  {field => <field.TextField label="Your name" placeholder="Jack Sparrow" required />}
                </form.AppField>

                <form.AppField name="email">
                  {field => <field.TextField type="email" label="Email" placeholder="jack@blackpearl.ship" required />}
                </form.AppField>

                <form.AppField name="password">
                  {field => <field.TextField type="password" label="Password" required />}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton className="w-full" disabled={submitted}>
                  {submitted ? 'Submitted' : 'Create Account'}
                </form.SubmitButton>
              </form>
            </CardContent>
          </form.AppForm>
        </Card>

        <Toaster position="bottom-center" />
      </>
    )
  },
}

export const WithHelpText: Story = {
  render: () => {
    const form = useAppForm({
      defaultValues: {
        username: '',
        email: '',
        password: '',
      },
      validators: {
        onSubmit: z.object({
          username: z.string().min(3, 'Username must be at least 3 characters'),
          email: z.email('Invalid email address'),
          password: z.string().min(8, 'Password must be at least 8 characters'),
        }),
      },
      onSubmit: () => {
        toast.success('Registration complete!')
      },
    })

    return (
      <>
        <Card className="w-96">
          <form.AppForm>
            <CardHeader>
              <CardTitle>Sign Up</CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  void form.handleSubmit(e)
                }}
                noValidate
                className="flex flex-col gap-y-4"
              >
                <form.AppField name="username">
                  {field => (
                    <field.TextField
                      label="Username"
                      placeholder="jack_sparrow"
                      helpText="This will be your public display name."
                      required
                    />
                  )}
                </form.AppField>

                <form.AppField name="email">
                  {field => (
                    <field.TextField
                      type="email"
                      label="Email"
                      placeholder="jack@blackpearl.ship"
                      helpText="We'll never share your email with anyone."
                      required
                    />
                  )}
                </form.AppField>

                <form.AppField name="password">
                  {field => (
                    <field.TextField
                      type="password"
                      label="Password"
                      helpText="Must be at least 8 characters with a number and symbol."
                      required
                    />
                  )}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton className="w-full">Create Account</form.SubmitButton>
              </form>
            </CardContent>
          </form.AppForm>
        </Card>

        <Toaster position="bottom-center" />
      </>
    )
  },
}

export const WithValidationErrors: Story = {
  render: () => {
    const form = useAppForm({
      defaultValues: {
        name: 'J',
        email: 'not-an-email',
        password: '123',
      },
      validators: {
        onSubmit: z.object({
          name: z.string().min(2, 'Name must be at least 2 characters'),
          email: z.email('Invalid email address'),
          password: z.string().min(8, 'Password must be at least 8 characters'),
        }),
      },
      onSubmit: () => {
        toast.success('This should not show because validation fails')
      },
    })

    // Trigger validation immediately so errors show for the demo
    void form.validateAllFields('submit')

    return (
      <>
        <Card className="w-96">
          <form.AppForm>
            <CardHeader>
              <CardTitle>Register</CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  void form.handleSubmit(e)
                }}
                noValidate
                className="flex flex-col gap-y-4"
              >
                <form.AppField name="name">
                  {field => <field.TextField label="Your name" placeholder="Jack Sparrow" required />}
                </form.AppField>

                <form.AppField name="email">
                  {field => <field.TextField type="email" label="Email" placeholder="jack@blackpearl.ship" required />}
                </form.AppField>

                <form.AppField name="password">
                  {field => <field.TextField type="password" label="Password" required />}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton className="w-full">Create Account</form.SubmitButton>
              </form>
            </CardContent>
          </form.AppForm>
        </Card>

        <Toaster position="bottom-center" />
      </>
    )
  },
}

export const WithFormError: Story = {
  render: () => {
    const {formElement, forwardErrorToForm} = useFormErrors()

    const form = useAppForm({
      defaultValues: {
        email: 'johndoe@mail.com',
        password: 'password',
      },
      validators: {
        onSubmit: z.object({
          email: z.email(),
          password: z.string().min(8),
        }),
      },
      async onSubmit({formApi}) {
        return forwardErrorToForm(formApi)(new Error('An account with this email already exists.'))
      },
    })

    return (
      <>
        <Card className="w-96">
          <form.AppForm>
            <CardHeader>
              <CardTitle>Log In</CardTitle>
            </CardHeader>

            <CardContent>
              <form
                ref={formElement}
                onSubmit={e => {
                  e.preventDefault()
                  void form.handleSubmit(e)
                }}
                noValidate
                className="flex flex-col gap-y-4"
              >
                <form.AppField name="email">
                  {field => <field.TextField type="email" label="Email" placeholder="jack@blackpearl.ship" required />}
                </form.AppField>

                <form.AppField name="password">
                  {field => <field.TextField type="password" label="Password" required />}
                </form.AppField>

                <form.FormError />

                <form.SubmitButton className="w-full">Log In</form.SubmitButton>
              </form>
            </CardContent>
          </form.AppForm>
        </Card>

        <Toaster position="bottom-center" />
      </>
    )
  },
}

export const HorizontalFields: Story = {
  render: () => {
    const form = useAppForm({
      defaultValues: {
        firstName: '',
        lastName: '',
        bio: '',
      },
      validators: {
        onSubmit: z.object({
          firstName: z.string().min(1, 'First name is required'),
          lastName: z.string().min(1, 'Last name is required'),
          bio: z.string().max(500, 'Bio must be under 500 characters'),
        }),
      },
      onSubmit: () => {
        toast.success('Profile saved!')
      },
    })

    return (
      <>
        <Card className="w-[32rem]">
          <form.AppForm>
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={e => {
                  e.preventDefault()
                  void form.handleSubmit(e)
                }}
                noValidate
                className="flex flex-col gap-y-4"
              >
                <form.AppField name="firstName">
                  {field => <field.TextField orientation="horizontal" label="First name" placeholder="Jack" required />}
                </form.AppField>

                <form.AppField name="lastName">
                  {field => (
                    <field.TextField orientation="horizontal" label="Last name" placeholder="Sparrow" required />
                  )}
                </form.AppField>

                <form.AppField name="bio">
                  {field => (
                    <field.TextareaField
                      orientation="horizontal"
                      label="Bio"
                      placeholder="Tell us about yourself..."
                      rows={4}
                    />
                  )}
                </form.AppField>

                <form.FormError />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      form.reset()
                      toast.info('Form cleared')
                    }}
                  >
                    Clear
                  </Button>
                  <form.SubmitButton>Save</form.SubmitButton>
                </div>
              </form>
            </CardContent>
          </form.AppForm>
        </Card>

        <Toaster position="bottom-center" />
      </>
    )
  },
}
