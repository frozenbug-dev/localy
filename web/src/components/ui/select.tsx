'use client'

import {CheckIcon, ChevronDownIcon, SearchIcon} from 'lucide-react'
import * as React from 'react'
import {
  Autocomplete,
  Button as ButtonPrimitive,
  composeRenderProps,
  Header as HeaderPrimitive,
  ListBox as ListBoxPrimitive,
  ListBoxItem as ListBoxItemPrimitive,
  ListBoxSection as ListBoxSectionPrimitive,
  Popover as PopoverPrimitive,
  SearchField,
  Select as SelectPrimitive,
  SelectValue as SelectValuePrimitive,
  Separator as SeparatorPrimitive,
  type ListBoxProps,
  type ListBoxSectionProps,
  type SearchFieldProps,
  type SelectProps,
  type SelectValueProps,
  useFilter,
} from 'react-aria-components'
import {cn, tv, type VariantProps} from 'tailwind-variants'

import {InputGroup, InputGroupAddon, InputGroupInput} from './input-group'

const selectStyles = tv({
  slots: {
    trigger: [
      'flex w-full items-center justify-between gap-1.5 rounded-lg border border-input hover:border-input-hover bg-background shadow-xs shadow-black/[0.03] py-2 pr-2 pl-2.5',
      'text-sm whitespace-nowrap transition-colors outline-none select-none',
      'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
      'disabled:cursor-not-allowed disabled:opacity-50',
      'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
      'data-placeholder:text-muted-foreground',
      'dark:bg-input/30 dark:hover:bg-input/50',
      'dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      '*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5',
    ],
    popover: [
      'relative isolate z-50 w-(--trigger-width) min-w-36 origin-(--trigger-anchor-point)',
      'overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10',
      'duration-100',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
      'data-[placement=bottom]:slide-in-from-top-2 data-[placement=left]:slide-in-from-right-2',
      'data-[placement=right]:slide-in-from-left-2 data-[placement=top]:slide-in-from-bottom-2',
      '**:data-[slot$=-item]:data-focused:bg-foreground/10',
    ],
    list: ['group/select-list max-h-[inherit] overflow-x-hidden overflow-y-auto outline-hidden p-1'],
    group: 'scroll-my-1',
    label: 'px-1.5 py-1 text-xs text-muted-foreground select-none',
    item: [
      'relative flex w-full cursor-default items-center gap-4 rounded-md py-1 pr-2 pl-2 text-sm outline-hidden select-none',
      'focus:bg-accent focus:text-accent-foreground',
      'not-data-[variant=destructive]:focus:**:text-accent-foreground',
      'data-focused:bg-accent data-focused:text-accent-foreground',
      'data-disabled:pointer-events-none data-disabled:opacity-50',
      'transition hover:duration-0 duration-100',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      '*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2',
    ],
    separator: 'pointer-events-none -mx-1 my-1 h-px bg-border',
    value: 'flex flex-1 text-left data-placeholder:text-muted-foreground',
    inputWrapper: 'p-1 pb-0',
    searchInput: [
      'h-7 border-transparent bg-transparent shadow-none hover:border-transparent dark:bg-transparent',
      'has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0',
    ],
  },
  variants: {
    size: {
      sm: {
        trigger: 'h-7 rounded-[min(var(--radius-md),10px)]',
      },
      default: {
        trigger: 'h-8',
      },
      lg: {
        trigger: 'h-10',
      },
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type SelectVariants = VariantProps<typeof selectStyles>

function Select<T extends object, M extends 'single' | 'multiple' = 'single'>({
  className,
  ...props
}: SelectProps<T, M>) {
  return <SelectPrimitive data-slot="select" className={cn('w-fit', className)} {...props} />
}

function SelectGroup<T extends object>({className, ...props}: ListBoxSectionProps<T>) {
  const {group} = selectStyles()
  return <ListBoxSectionPrimitive data-slot="select-group" className={group({className})} {...props} />
}

function SelectValue<T extends object>({className, children, ...props}: SelectValueProps<T>) {
  const {value} = selectStyles()
  return (
    <SelectValuePrimitive data-slot="select-value" className={cn(value(), className)} {...props}>
      {typeof children === 'function'
        ? children
        : ({selectedItems, selectedText, defaultChildren}) =>
            selectedItems.length > 1 ? selectedText : defaultChildren}
    </SelectValuePrimitive>
  )
}

function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: Omit<React.ComponentProps<typeof ButtonPrimitive>, 'children' | 'size'> & {
  children?: React.ReactNode
  size?: SelectVariants['size']
}) {
  const {trigger} = selectStyles({size})
  return (
    <ButtonPrimitive data-slot="select-trigger" data-size={size} className={cn(trigger(), className)} {...props}>
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ButtonPrimitive>
  )
}

function SelectPopover({
  className,
  children,
  placement = 'bottom start',
  offset = 4,
  crossOffset = 0,
  ...props
}: Omit<React.ComponentProps<typeof PopoverPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: React.ReactNode
}) {
  const {popover} = selectStyles()
  return (
    <PopoverPrimitive
      data-slot="select-content"
      placement={placement}
      offset={offset}
      crossOffset={crossOffset}
      className={cn(popover(), className)}
      {...props}
    >
      {children}
    </PopoverPrimitive>
  )
}

function SelectContent({
  className,
  children,
  placement = 'bottom start',
  offset = 4,
  crossOffset = 0,
  ...props
}: Omit<React.ComponentProps<typeof PopoverPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <SelectPopover
      className={cn('w-max min-w-(--trigger-width)', className)}
      placement={placement}
      offset={offset}
      crossOffset={crossOffset}
      {...props}
    >
      <SelectList>{children}</SelectList>
    </SelectPopover>
  )
}

function SelectList<T extends object>({className, ...props}: ListBoxProps<T>) {
  const {list} = selectStyles()
  return <ListBoxPrimitive data-slot="select-list" className={cn(list(), className)} {...props} />
}

function SelectInput({className, placeholder, ...props}: SearchFieldProps & {placeholder?: string}) {
  const {inputWrapper, searchInput} = selectStyles()
  return (
    <SearchField {...props} autoFocus data-slot="select-input-wrapper" className={cn(inputWrapper(), className)}>
      <InputGroup className={searchInput()}>
        <InputGroupInput
          data-slot="select-input"
          placeholder={placeholder}
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </SearchField>
  )
}

/**
 * Popover content with a search field that filters the items as you type (react-aria Autocomplete).
 * Use instead of `SelectContent` for long lists; works with single and multiple selection.
 */
function SelectSearchContent({
  className,
  children,
  searchPlaceholder = 'Search…',
  emptyLabel = 'No matches',
  placement = 'bottom start',
  ...props
}: Omit<React.ComponentProps<typeof PopoverPrimitive>, 'className' | 'children'> & {
  className?: string
  children?: React.ReactNode
  searchPlaceholder?: string
  emptyLabel?: string
}) {
  const {contains} = useFilter({sensitivity: 'base'})
  return (
    <SelectPopover className={className} placement={placement} {...props}>
      <Autocomplete filter={contains}>
        <SelectInput aria-label={searchPlaceholder} placeholder={searchPlaceholder} />
        <SelectList
          renderEmptyState={() => <div className="text-muted-foreground py-2 text-center text-sm">{emptyLabel}</div>}
        >
          {children}
        </SelectList>
      </Autocomplete>
    </SelectPopover>
  )
}

function SelectLabel({className, ...props}: React.ComponentProps<typeof HeaderPrimitive>) {
  const {label} = selectStyles()
  return <HeaderPrimitive data-slot="select-label" className={label({className})} {...props} />
}

function SelectItem({className, children, ...props}: React.ComponentProps<typeof ListBoxItemPrimitive>) {
  const {item} = selectStyles()
  return (
    <ListBoxItemPrimitive
      data-slot="select-item"
      textValue={typeof children === 'string' ? children : undefined}
      className={cn(item(), className)}
      {...props}
    >
      {composeRenderProps(children, (children, {isSelected}) => (
        <>
          <span className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">{children}</span>
          <span className="pointer-events-none flex size-4 shrink-0 items-center justify-center">
            {isSelected ? <CheckIcon className="pointer-events-none" /> : null}
          </span>
        </>
      ))}
    </ListBoxItemPrimitive>
  )
}

function SelectSeparator({className, ...props}: React.ComponentProps<typeof SeparatorPrimitive>) {
  const {separator} = selectStyles()
  return <SeparatorPrimitive data-slot="select-separator" className={separator({className})} {...props} />
}

function SelectEmpty({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="select-empty"
      className={cn(
        'hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/select-list:flex',
        className
      )}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectInput,
  SelectSearchContent,
  SelectItem,
  SelectLabel,
  SelectList,
  SelectPopover,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectEmpty,
}
