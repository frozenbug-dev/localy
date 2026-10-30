import {CheckIcon, MinusIcon} from 'lucide-react'
import {Checkbox as CheckboxPrimitive, composeRenderProps, type CheckboxProps} from 'react-aria-components'
import {tv} from 'tailwind-variants'

const checkbox = tv({
  slots: {
    root: 'group/checkbox inline-flex cursor-default items-center gap-2 text-sm outline-none',
    indicator: [
      'flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input bg-background',
      'text-primary-foreground transition-colors duration-100',
      'group-data-focus-visible/checkbox:ring-2 group-data-focus-visible/checkbox:ring-ring/50',
      '[&_svg]:size-3',
    ],
  },
  variants: {
    isChecked: {true: {indicator: 'border-primary bg-primary'}},
  },
})

/** Interactive checkbox (react-aria). Children render as its label. */
function Checkbox({className, children, ...props}: CheckboxProps) {
  const {root} = checkbox()
  return (
    <CheckboxPrimitive
      data-slot="checkbox"
      className={composeRenderProps(className, className => root({className}))}
      {...props}
    >
      {composeRenderProps(children, (children, {isSelected, isIndeterminate}) => (
        <>
          <CheckboxIndicator isSelected={isSelected} isIndeterminate={isIndeterminate} />
          {children}
        </>
      ))}
    </CheckboxPrimitive>
  )
}

interface CheckboxIndicatorProps {
  isSelected: boolean
  isIndeterminate?: boolean
  className?: string
}

/** The visual box only, for places where selection is handled by a parent (e.g. list rows). */
function CheckboxIndicator({isSelected, isIndeterminate = false, className}: CheckboxIndicatorProps) {
  const {indicator} = checkbox({isChecked: isSelected || isIndeterminate})
  return (
    <span data-slot="checkbox-indicator" aria-hidden className={indicator({className})}>
      {isIndeterminate ? <MinusIcon /> : isSelected ? <CheckIcon /> : null}
    </span>
  )
}

Checkbox.variants = checkbox

export {Checkbox, CheckboxIndicator}
