import {ChevronDownIcon} from 'lucide-react'
import * as React from 'react'
import {
  Button as ButtonPrimitive,
  ComboBox as ComboBoxPrimitive,
  Group as GroupPrimitive,
  type ComboBoxProps,
  type ListBoxProps,
} from 'react-aria-components'
import {cn, tv} from 'tailwind-variants'

import {Input} from './input'
import {SelectItem, SelectList, SelectPopover} from './select'

const comboboxStyles = tv({
  slots: {
    group: 'relative flex w-full items-center',
    prefix: 'pointer-events-none absolute left-2.5 flex items-center',
    input: 'pr-8',
    button: [
      'absolute right-1 flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none',
      'hover:text-foreground data-disabled:opacity-50',
    ],
    empty: 'py-2 text-center text-sm text-muted-foreground',
  },
})

/** A text input with a filterable list of options (react-aria ComboBox); use for long single-select lists. */
function Combobox<T extends object>({className, ...props}: ComboBoxProps<T>) {
  return <ComboBoxPrimitive data-slot="combobox" className={cn('w-full', className)} {...props} />
}

/** The input and its toggle button; `prefix` renders inside the input on the left (e.g. an icon). */
function ComboboxInput({
  prefix,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, 'prefix'> & {prefix?: React.ReactNode}) {
  const styles = comboboxStyles()
  return (
    <GroupPrimitive data-slot="combobox-group" className={styles.group()}>
      {prefix && <span className={styles.prefix()}>{prefix}</span>}
      <Input data-slot="combobox-input" className={cn(styles.input(), prefix && 'pl-8', className)} {...props} />
      <ButtonPrimitive data-slot="combobox-button" className={styles.button()}>
        <ChevronDownIcon className="size-4" />
      </ButtonPrimitive>
    </GroupPrimitive>
  )
}

function ComboboxContent<T extends object>({
  className,
  emptyLabel = 'No matches',
  maxHeight = 224,
  ...props
}: Omit<ListBoxProps<T>, 'className'> & {
  /** Classes for the popover, e.g. its width. */
  className?: string
  emptyLabel?: string
  /**
   * Upper limit for the popover; it shrinks further to the space available. React Aria sets the
   * height inline, so a CSS class can't cap it. Short enough to open below inputs in a dialog,
   * so filtering shrinks the list towards the input instead of moving it around above.
   */
  maxHeight?: number
}) {
  const styles = comboboxStyles()
  return (
    <SelectPopover className={className} maxHeight={maxHeight}>
      <SelectList renderEmptyState={() => <div className={styles.empty()}>{emptyLabel}</div>} {...props} />
    </SelectPopover>
  )
}

const ComboboxItem = SelectItem

export {Combobox, ComboboxContent, ComboboxInput, ComboboxItem}
