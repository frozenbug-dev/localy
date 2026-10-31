import {forwardRef, useId} from 'react'

import {Field, FieldContent, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {Input} from '#/components/ui/input'

import {useFieldContext} from './form-context'

interface TextFieldProps {
  label: string
  required?: boolean
  hideLabel?: boolean
  disabled?: boolean
  placeholder?: string
  helpText?: string
  type?: 'text' | 'email' | 'tel' | 'url' | 'password'
  className?: string
  maxLength?: number
  autoFocus?: boolean
  autoComplete?: React.ComponentProps<'input'>['autoComplete']
  inputMode?: React.ComponentProps<'input'>['inputMode']
  orientation?: 'vertical' | 'horizontal' | 'responsive'
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    required,
    hideLabel,
    label,
    helpText,
    disabled,
    type = 'text',
    placeholder,
    className,
    maxLength,
    autoFocus,
    autoComplete,
    inputMode,
    orientation = 'vertical',
  },
  ref
) {
  const id = useId()
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  const inputElement = (
    <Input
      id={id}
      ref={ref}
      autoFocus={autoFocus}
      autoComplete={autoComplete}
      inputMode={inputMode}
      type={type}
      name={field.name}
      value={field.state.value}
      onChange={e => field.handleChange(e.target.value)}
      onBlur={() => field.handleBlur()}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      maxLength={maxLength}
      aria-invalid={isInvalid}
      aria-describedby={`${id}-helptext`}
    />
  )

  const helpTextElement = helpText && <FieldDescription id={`${id}-helptext`}>{helpText}</FieldDescription>

  const errorElement = isInvalid && <FieldError errors={field.state.meta.errors} />

  if (orientation === 'vertical') {
    return (
      <Field className={className} data-invalid={isInvalid}>
        <FieldLabel htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
          {label}
          {required && <span className="text-destructive"> *</span>}
        </FieldLabel>

        {inputElement}
        {helpTextElement}
        {errorElement}
      </Field>
    )
  }

  return (
    <Field className={className} data-invalid={isInvalid} orientation={orientation}>
      <FieldLabel htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </FieldLabel>

      <FieldContent>
        {inputElement}
        {helpTextElement}
        {errorElement}
      </FieldContent>
    </Field>
  )
})
