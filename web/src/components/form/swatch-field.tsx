import type {SwatchOption} from '#/components/blocks/appearance/appearance-colors'
import {SwatchGroup} from '#/components/blocks/appearance/swatch-group'
import {Field, FieldDescription, FieldError} from '#/components/ui/field'

import {useFieldContext} from './form-context'

export type {SwatchOption}

interface SwatchFieldProps {
  label: string
  options: SwatchOption[]
  helpText?: string
}

export function SwatchField({label, options, helpText}: SwatchFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <SwatchGroup
        label={label}
        options={options}
        value={field.state.value}
        onChange={value => field.handleChange(value)}
        onBlur={() => field.handleBlur()}
      />
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
