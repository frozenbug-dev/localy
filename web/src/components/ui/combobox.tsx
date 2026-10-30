'use client'

import {Combobox as ComboboxPrimitive} from '@base-ui/react'
import {CheckIcon, XIcon} from 'lucide-react'
import * as React from 'react'
import {cn, tv} from 'tailwind-variants'

import {Button} from './button'
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from './input-group'

const comboboxStyles = tv({
  slots: {
    trigger: "[&_svg:not([class*='size-'])]:size-4",
    content: [
      'group/combobox-content relative origin-(--transform-origin) overflow-hidden',
      'max-h-(--available-height) w-(--anchor-width) max-w-(--available-width)',
      'min-w-[calc(var(--anchor-width)+(--spacing(7)))] data-[chips=true]:min-w-(--anchor-width)',
      'p-1',
      'rounded-md bg-popover text-popover-foreground',
      'shadow-md ring-1 ring-border',
      'duration-100',
      'data-[side=bottom]:slide-in-from-top-2',
      'data-[side=inline-end]:slide-in-from-left-2',
      'data-[side=inline-start]:slide-in-from-right-2',
      'data-[side=left]:slide-in-from-right-2',
      'data-[side=right]:slide-in-from-left-2',
      'data-[side=top]:slide-in-from-bottom-2',
      '*:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0',
      '*:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30',
      '*:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none',
      'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95',
      'data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
    ],
    list: [
      'no-scrollbar max-h-[min(calc(--spacing(72)-(--spacing(9))),calc(var(--available-height)-(--spacing(9))))]',
      'scroll-py-1 overflow-y-auto overscroll-contain p-1',
      'data-empty:p-0',
    ],
    item: [
      'relative flex w-full cursor-default items-center gap-2 rounded h-9 pr-8 pl-3 text-sm outline-hidden select-none',
      'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
      'not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground',
      'data-disabled:pointer-events-none data-disabled:opacity-50',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-")]:size-4',
    ],
    label: 'px-1.5 py-1 text-xs text-muted-foreground',
    empty: [
      'hidden w-full justify-center py-2 text-center text-sm text-muted-foreground',
      'group-data-empty/combobox-content:flex',
    ],
    separator: '-mx-1 my-1 h-px bg-border',
    chips: [
      'flex min-h-9 flex-wrap items-center gap-1 rounded-md border border-input hover:border-input-hover',
      'bg-input/20 bg-clip-padding px-3 py-1 text-sm',
      'transition-colors',
      'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
      'has-aria-invalid:border-destructive has-aria-invalid:ring-2 has-aria-invalid:ring-destructive/20',
      'dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40',
      'has-data-[slot=combobox-chip]:px-1',
    ],
    chip: [
      'flex w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5',
      'text-xs font-medium whitespace-nowrap text-foreground',
      'has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50',
      'has-data-[slot=combobox-chip-remove]:pr-0',
    ],
    chipsInput: 'min-w-16 flex-1 outline-none',
  },
})

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({...props}: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: Omit<ComboboxPrimitive.Trigger.Props, 'className'> & {className?: string}) {
  const {trigger} = comboboxStyles()
  return (
    <ComboboxPrimitive.Trigger data-slot="combobox-trigger" className={trigger({className})} {...props}>
      {children}
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({className, ...props}: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      className={className}
      {...props}
      render={
        <InputGroupButton variant="ghost" size="icon-xs">
          <XIcon className="pointer-events-none" />
        </InputGroupButton>
      }
    />
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, 'className'> & {
  className?: string
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup className={`w-auto rounded-md ${className ?? ''}`}>
      <ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxPopupInput(
  props: Omit<ComboboxPrimitive.Input.Props, 'className'> & {
    className?: string
    showTrigger?: boolean
    showClear?: boolean
  }
) {
  return (
    <ComboboxPrimitive.Input
      className={cn('flex h-7 w-full items-center px-3', 'text-sm', 'focus:outline-none')}
      {...props}
    />
  )
}

function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  anchor,
  ...props
}: Omit<ComboboxPrimitive.Popup.Props, 'className'> &
  Pick<ComboboxPrimitive.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'> & {
    className?: string
  }) {
  const {content} = comboboxStyles()
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={content({className})}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({className, ...props}: Omit<ComboboxPrimitive.List.Props, 'className'> & {className?: string}) {
  const {list} = comboboxStyles()
  return <ComboboxPrimitive.List data-slot="combobox-list" className={list({className})} {...props} />
}

function ComboboxItem({
  className,
  children,
  ...props
}: Omit<ComboboxPrimitive.Item.Props, 'className'> & {className?: string}) {
  const {item} = comboboxStyles()
  return (
    <ComboboxPrimitive.Item data-slot="combobox-item" className={item({className})} {...props}>
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
            <CheckIcon size={14} className="pointer-events-none" />
          </span>
        }
      />
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({className, ...props}: Omit<ComboboxPrimitive.Group.Props, 'className'> & {className?: string}) {
  return <ComboboxPrimitive.Group data-slot="combobox-group" className={className} {...props} />
}

function ComboboxLabel({
  className,
  ...props
}: Omit<ComboboxPrimitive.GroupLabel.Props, 'className'> & {className?: string}) {
  const {label} = comboboxStyles()
  return <ComboboxPrimitive.GroupLabel data-slot="combobox-label" className={label({className})} {...props} />
}

function ComboboxCollection({...props}: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
}

function ComboboxEmpty({className, ...props}: Omit<ComboboxPrimitive.Empty.Props, 'className'> & {className?: string}) {
  const {empty} = comboboxStyles()
  return <ComboboxPrimitive.Empty data-slot="combobox-empty" className={empty({className})} {...props} />
}

function ComboboxSeparator({
  className,
  ...props
}: Omit<ComboboxPrimitive.Separator.Props, 'className'> & {className?: string}) {
  const {separator} = comboboxStyles()
  return <ComboboxPrimitive.Separator data-slot="combobox-separator" className={separator({className})} {...props} />
}

function ComboboxChips({
  className,
  ...props
}: Omit<React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> & ComboboxPrimitive.Chips.Props, 'className'> & {
  className?: string
}) {
  const {chips} = comboboxStyles()
  return <ComboboxPrimitive.Chips data-slot="combobox-chips" className={chips({className})} {...props} />
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: Omit<ComboboxPrimitive.Chip.Props, 'className'> & {
  className?: string
  children?: React.ReactNode
  showRemove?: boolean
  value?: string
}) {
  const {chip} = comboboxStyles()
  return (
    <ComboboxPrimitive.Chip data-slot="combobox-chip" className={chip({className})} {...props}>
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
          render={
            <Button variant="ghost" size="icon-xs">
              <XIcon className="pointer-events-none" />
            </Button>
          }
        />
      )}
    </ComboboxPrimitive.Chip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: Omit<ComboboxPrimitive.Input.Props, 'className'> & {className?: string}) {
  const {chipsInput} = comboboxStyles()
  return <ComboboxPrimitive.Input data-slot="combobox-chip-input" className={chipsInput({className})} {...props} />
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  ComboboxPopupInput,
}
