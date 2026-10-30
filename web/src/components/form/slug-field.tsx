import {useId} from 'react'

import {Field, FieldDescription, FieldError, FieldLabel} from '#/components/ui/field'
import {InputGroup, InputGroupAddon, InputGroupInput, InputGroupText} from '#/components/ui/input-group'

import {useFieldContext} from './form-context'

interface SlugFieldProps {
  label: string
  /** Shown in front of the input, e.g. the URL the slug is appended to. */
  prefix?: string
  placeholder?: string
  helpText?: string
}

/** URL-safe identifier input: lowercases and dashes what you type, trims stray dashes on blur. */
export function SlugField({label, prefix, placeholder, helpText}: SlugFieldProps) {
  const id = useId()
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        {prefix && (
          <InputGroupAddon>
            <InputGroupText className="font-normal">{prefix}</InputGroupText>
          </InputGroupAddon>
        )}
        <InputGroupInput
          id={id}
          name={field.name}
          value={field.state.value}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={isInvalid}
          aria-describedby={helpText ? `${id}-help` : undefined}
          onChange={event => field.handleChange(toSlugInProgress(event.target.value))}
          onBlur={() => {
            field.handleChange(field.state.value.replace(/^-+|-+$/g, ''))
            field.handleBlur()
          }}
        />
      </InputGroup>
      {helpText && <FieldDescription id={`${id}-help`}>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

/** Keeps a trailing dash while typing so "my-" can become "my-app". */
function toSlugInProgress(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-/, '')
}
