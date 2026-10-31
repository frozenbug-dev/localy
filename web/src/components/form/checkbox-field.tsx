import {Checkbox} from '#/components/ui/checkbox'
import {Field, FieldDescription} from '#/components/ui/field'

import {useFieldContext} from './form-context'

interface CheckboxFieldProps {
  label: string
  helpText?: string
  disabled?: boolean
  className?: string
}

export function CheckboxField({label, helpText, disabled, className}: CheckboxFieldProps) {
  const field = useFieldContext<boolean>()

  return (
    <Field className={className}>
      <Checkbox
        name={field.name}
        isSelected={field.state.value}
        onChange={isSelected => field.handleChange(isSelected)}
        onBlur={() => field.handleBlur()}
        isDisabled={disabled}
      >
        {label}
      </Checkbox>
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
    </Field>
  )
}
