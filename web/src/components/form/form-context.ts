import {createFormHookContexts, FormApi} from '@tanstack/react-form'
import {useRef} from 'react'

const {fieldContext, formContext, useFieldContext, useFormContext} = createFormHookContexts()

export {fieldContext, formContext, useFieldContext, useFormContext}

export function useFormErrors() {
  const formElement = useRef<HTMLFormElement | null>(null)

  return {
    formElement,
    focusErroredField: () => {
      // @ts-expect-error
      formElement.current?.querySelector('[aria-invalid=true]')?.focus()
    },
    forwardErrorToForm:
      <A = any, B = any, C = any, D = any, E = any, F = any, G = any, H = any, I = any, J = any, K = any>(
        // @ts-expect-error
        formApi: FormApi<A, B, C, D, E, F, G, H, I, J, K, any>
      ) =>
      (error: unknown) => {
        formApi.setErrorMap({
          onSubmit: {form: error, fields: {}},
        })
      },
  }
}
