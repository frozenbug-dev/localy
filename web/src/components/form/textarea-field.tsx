import {forwardRef, useId} from 'react'

import {Field, FieldContent, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {Textarea} from '#/components/ui/textarea'

import {useFieldContext} from './form-context'

interface TextareaFieldProps {
  label: string
  required?: boolean
  hideLabel?: boolean
  disabled?: boolean
  placeholder?: string
  helpText?: string
  rows?: number
  className?: string
  maxLength?: number
  orientation?: 'vertical' | 'horizontal' | 'responsive'
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  {required, hideLabel, label, helpText, disabled, placeholder, className, maxLength, rows, orientation = 'vertical'},
  ref
) {
  const id = useId()
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  const textareaElement = (
    <Textarea
      id={id}
      ref={ref}
      name={field.name}
      value={field.state.value}
      onChange={e => field.handleChange(e.target.value)}
      onBlur={() => field.handleBlur()}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      maxLength={maxLength}
      rows={rows}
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

        {textareaElement}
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
        {textareaElement}
        {helpTextElement}
        {errorElement}
      </FieldContent>
    </Field>
  )
})
