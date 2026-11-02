import {Label, Radio, RadioGroup, type RadioGroupProps} from 'react-aria-components'
import {cn, tv} from 'tailwind-variants'

import type {SwatchOption} from './appearance-colors'

const swatch = tv({
  base: 'ring-offset-background cursor-default rounded-full ring-offset-2 transition-shadow duration-100',
  variants: {
    size: {
      sm: 'size-4 ring-offset-1',
      default: 'size-7',
    },
    isSelected: {true: 'ring-foreground ring-2'},
    isFocusVisible: {true: ''},
  },
  compoundVariants: [{isSelected: false, isFocusVisible: true, class: 'ring-ring/60 ring-2'}],
  defaultVariants: {size: 'default'},
})

interface SwatchGroupProps extends Omit<RadioGroupProps, 'children' | 'className' | 'onChange'> {
  label: string
  /** Hides the label visually; it still names the group for screen readers. */
  hideLabel?: boolean
  options: SwatchOption[]
  onChange?: (value: string) => void
  size?: 'sm' | 'default'
  className?: string
}

/** A row of color swatches (react-aria radio group): arrow keys move, the selected one gets a ring. */
export function SwatchGroup({label, hideLabel, options, size, className, ...props}: SwatchGroupProps) {
  return (
    <RadioGroup
      orientation="horizontal"
      aria-label={hideLabel ? label : undefined}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      {!hideLabel && <Label className="text-sm font-medium">{label}</Label>}
      <div className={cn('flex flex-wrap', size === 'sm' ? 'gap-2.5' : 'gap-2')}>
        {options.map(option => (
          <Radio
            key={option.value}
            value={option.value}
            aria-label={option.label}
            className={({isSelected, isFocusVisible}) =>
              swatch({size, isSelected, isFocusVisible, className: option.swatchClassName})
            }
          />
        ))}
      </div>
    </RadioGroup>
  )
}
