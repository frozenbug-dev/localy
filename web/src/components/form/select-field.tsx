import {useId} from 'react'

import {Field, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'

import {useFieldContext} from './form-context'

export interface SelectFieldOption {
  id: string
  label: string
}

interface SelectFieldProps {
  label: string
  options: SelectFieldOption[]
  placeholder?: string
  helpText?: string
  hideLabel?: boolean
  disabled?: boolean
  className?: string
}

export function SelectField({label, options, placeholder, helpText, hideLabel, disabled, className}: SelectFieldProps) {
  const id = useId()
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field className={className} data-invalid={isInvalid}>
      <FieldLabel id={`${id}-label`} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </FieldLabel>
      <Select
        aria-labelledby={`${id}-label`}
        name={field.name}
        value={field.state.value}
        onChange={value => field.handleChange(String(value))}
        onBlur={() => field.handleBlur()}
        isDisabled={disabled}
        isInvalid={isInvalid}
        placeholder={placeholder}
        className="w-full"
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.id} id={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
