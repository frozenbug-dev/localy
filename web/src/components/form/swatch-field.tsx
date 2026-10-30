import {Label, Radio, RadioGroup} from 'react-aria-components'
import {cn} from 'tailwind-variants'

import {Field, FieldDescription, FieldError} from '#/components/ui/field'

import {useFieldContext} from './form-context'

export interface SwatchOption {
  value: string
  label: string
  /** Background class of the swatch, e.g. `bg-blue-500`. */
  swatchClassName: string
}

interface SwatchFieldProps {
  label: string
  options: SwatchOption[]
  helpText?: string
}

/** A row of color swatches (react-aria radio group): arrow keys move, the selected one gets a ring. */
export function SwatchField({label, options, helpText}: SwatchFieldProps) {
  const field = useFieldContext<string>()
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <RadioGroup
        value={field.state.value}
        onChange={value => field.handleChange(value)}
        onBlur={() => field.handleBlur()}
        orientation="horizontal"
        className="flex flex-col gap-2"
      >
        <Label className="text-sm font-medium">{label}</Label>
        <div className="flex flex-wrap gap-2">
          {options.map(option => (
            <Radio
              key={option.value}
              value={option.value}
              aria-label={option.label}
              className={({isSelected, isFocusVisible}) =>
                cn(
                  'ring-offset-background size-7 cursor-default rounded-full ring-offset-2 transition-shadow duration-100',
                  option.swatchClassName,
                  isSelected && 'ring-foreground ring-2',
                  isFocusVisible && !isSelected && 'ring-ring/60 ring-2'
                ) ?? ''
              }
            />
          ))}
        </div>
      </RadioGroup>
      {helpText && <FieldDescription>{helpText}</FieldDescription>}
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
