import {Alert, AlertDescription} from '#/components/ui/alert'

import {useFormContext} from './form-context'

export function FormError() {
  const form = useFormContext()

  return (
    <form.Subscribe selector={state => state.errorMap.onSubmit}>
      {error => {
        if (error instanceof Error === false) return null

        return (
          <Alert variant="destructive">
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )
      }}
    </form.Subscribe>
  )
}
