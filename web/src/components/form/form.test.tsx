import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import * as z from 'zod'

import {useAppForm, useFormErrors} from './index'

describe('form validation', () => {
  test('submitting empty form shows validation errors', async () => {
    const Form = () => {
      const {formElement} = useFormErrors()

      const form = useAppForm({
        defaultValues: {name: ''},
        validators: {
          onSubmit: z.object({
            name: z.string().min(1, 'Name is required'),
          }),
        },
        onSubmit: async () => {},
      })

      return (
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          role="form"
        >
          <form.AppForm>
            <form.AppField name="name">
              {field => <field.TextField label="Name" placeholder="Enter name" required />}
            </form.AppField>
            <form.SubmitButton>Submit</form.SubmitButton>
          </form.AppForm>
        </form>
      )
    }

    const screen = await render(<Form />)

    await screen.getByRole('button', {name: 'Submit'}).click()

    await expect.element(screen.getByText('Name is required')).toBeVisible()
  })

  test('submit calls onSubmitInvalid and shows errors in DOM', async () => {
    const onInvalid = vi.fn()

    const Form = () => {
      const {formElement} = useFormErrors()
      const form = useAppForm({
        defaultValues: {name: ''},
        validators: {
          onSubmit: z.object({
            name: z.string().min(1, 'Name is required'),
          }),
        },
        onSubmitInvalid: () => onInvalid(),
        onSubmit: async () => {},
      })
      return (
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          role="form"
        >
          <form.AppForm>
            <form.AppField name="name">
              {field => <field.TextField label="Name" placeholder="Enter name" required />}
            </form.AppField>
            <form.FormError />
            <form.SubmitButton>Submit</form.SubmitButton>
          </form.AppForm>
        </form>
      )
    }

    const screen = await render(<Form />)

    await screen.getByRole('button', {name: 'Submit'}).click()

    expect(onInvalid).toHaveBeenCalled()
    await expect.element(screen.getByText('Name is required')).toBeVisible()
  })

  test('onSubmit can surface form-level error via FormError', async () => {
    const serverError = 'Server error: email already taken'

    const Form = () => {
      const {formElement, forwardErrorToForm} = useFormErrors()

      const form = useAppForm({
        defaultValues: {email: 'john@test.com'},
        validators: {
          onSubmit: z.object({
            email: z.email(),
          }),
        },
        async onSubmit({formApi}) {
          return forwardErrorToForm(formApi)(new Error(serverError))
        },
      })

      return (
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          role="form"
        >
          <form.AppForm>
            <form.AppField name="email">{field => <field.TextField label="Email" />}</form.AppField>
            <form.FormError />
            <form.SubmitButton>Submit</form.SubmitButton>
          </form.AppForm>
        </form>
      )
    }

    const screen = await render(<Form />)

    await screen.getByRole('button', {name: 'Submit'}).click()

    await expect.element(screen.getByText(serverError)).toBeVisible()
  })

  test('valid submit calls onSubmit', async () => {
    const onSubmit = vi.fn()

    const Form = () => {
      const {formElement} = useFormErrors()
      const form = useAppForm({
        defaultValues: {name: 'John'},
        validators: {
          onSubmit: z.object({
            name: z.string().min(1, 'Name is required'),
          }),
        },
        onSubmit: async ({value}) => onSubmit(value),
      })
      return (
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          role="form"
        >
          <form.AppForm>
            <form.AppField name="name">
              {field => <field.TextField label="Name" placeholder="Enter name" required />}
            </form.AppField>
            <form.SubmitButton>Submit</form.SubmitButton>
          </form.AppForm>
        </form>
      )
    }

    const screen = await render(<Form />)

    await screen.getByRole('button', {name: 'Submit'}).click()

    expect(onSubmit).toHaveBeenCalledWith({name: 'John'})
  })
})
