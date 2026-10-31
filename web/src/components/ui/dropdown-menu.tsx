import {ArrowRight01Icon, Tick02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import * as React from 'react'
import {
  Button as ButtonPrimitive,
  Header,
  Menu as MenuPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuSection,
  MenuTrigger,
  Popover as PopoverPrimitive,
  Separator as SeparatorPrimitive,
  SubmenuTrigger,
  type ButtonProps,
  type Key,
  type MenuItemProps,
  type MenuProps,
  type MenuTriggerProps,
  type PopoverProps,
} from 'react-aria-components'
import {tv, cn, type ClassValue} from 'tailwind-variants'

import {toPlacement, type Align, type Side} from './placement'

const dropdownMenu = tv({
  slots: {
    popover: [
      'z-50 min-w-32 overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none',
      'data-[placement=bottom]:slide-in-from-top-2 data-[placement=top]:slide-in-from-bottom-2',
      'data-[placement=left]:slide-in-from-right-2 data-[placement=right]:slide-in-from-left-2',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-entering:duration-100',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95 data-exiting:duration-100',
    ],
    menu: 'max-h-[inherit] overflow-x-hidden overflow-y-auto p-1 outline-none',
    label: 'px-2 py-1.5 text-xs text-muted-foreground data-inset:pl-7.5',
    subTrigger: 'data-open:bg-accent data-open:text-accent-foreground',
    separator: '-mx-1 my-1 h-px bg-border/50',
    shortcut:
      'ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-focused/dropdown-menu-item:text-accent-foreground',
    indicator: 'pointer-events-none absolute right-2 flex items-center justify-center',
  },
})

const dropdownMenuItem = tv({
  base: [
    'group/dropdown-menu-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none',
    'data-inset:pl-7.5 data-disabled:pointer-events-none data-disabled:opacity-50',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  ],
  variants: {
    variant: {
      default: 'data-focused:bg-accent data-focused:text-accent-foreground data-focused:**:text-accent-foreground',
      destructive:
        'text-destructive data-focused:bg-destructive/10 data-focused:text-destructive dark:data-focused:bg-destructive/20 *:[svg]:text-destructive',
    },
    hasIndicator: {true: 'pr-8'},
  },
  defaultVariants: {
    variant: 'default',
  },
})

/** Children: a `DropdownMenuTrigger` (or any react-aria Button) followed by `DropdownMenuContent`. */
function DropdownMenu(props: MenuTriggerProps) {
  return <MenuTrigger {...props} />
}

/** Unstyled react-aria Button; pass `render` to render it as another button (e.g. a sidebar item). */
function DropdownMenuTrigger(props: ButtonProps) {
  return <ButtonPrimitive data-slot="dropdown-menu-trigger" {...props} />
}

interface DropdownMenuContentProps<T> extends Omit<MenuProps<T>, 'className'> {
  side?: Side
  align?: Align
  sideOffset?: number
  className?: string
  popoverProps?: Omit<PopoverProps, 'children'>
}

function DropdownMenuContent<T extends object>({
  side = 'bottom',
  align = 'start',
  sideOffset = 4,
  className,
  popoverProps,
  ...props
}: DropdownMenuContentProps<T>) {
  const {popover, menu} = dropdownMenu()
  return (
    <PopoverPrimitive
      placement={toPlacement(side, align)}
      offset={sideOffset}
      className={cn(popover(), className)}
      {...popoverProps}
    >
      <MenuPrimitive data-slot="dropdown-menu-content" className={menu()} {...props} />
    </PopoverPrimitive>
  )
}

interface DropdownMenuItemProps extends Omit<MenuItemProps, 'className' | 'children' | 'onClick' | 'value'> {
  children?: React.ReactNode
  className?: ClassValue
  inset?: boolean
  variant?: 'default' | 'destructive'
  /** Alias for `onAction`. */
  onClick?: () => void
  /** Alias for `isDisabled`. */
  disabled?: boolean
}

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  onClick,
  onAction,
  disabled,
  isDisabled,
  textValue,
  children,
  ...props
}: DropdownMenuItemProps) {
  return (
    <MenuItemPrimitive
      data-slot="dropdown-menu-item"
      data-inset={inset || undefined}
      textValue={textValue ?? textOf(children)}
      isDisabled={isDisabled ?? disabled}
      onAction={onAction ?? onClick}
      className={dropdownMenuItem({variant, className})}
      {...props}
    >
      {children}
    </MenuItemPrimitive>
  )
}

/** A labelled section; `DropdownMenuLabel` children become its header. */
function DropdownMenuGroup({children, ...props}: React.ComponentProps<typeof MenuSection>) {
  return (
    <MenuSection data-slot="dropdown-menu-group" {...props}>
      {children}
    </MenuSection>
  )
}

function DropdownMenuLabel({className, inset, ...props}: React.ComponentProps<typeof Header> & {inset?: boolean}) {
  const {label} = dropdownMenu()
  return (
    <Header
      data-slot="dropdown-menu-label"
      data-inset={inset || undefined}
      className={cn(label(), className)}
      {...props}
    />
  )
}

/** Children: a `DropdownMenuSubTrigger` followed by `DropdownMenuSubContent`. */
function DropdownMenuSub({children, delay}: {children: [React.ReactElement, React.ReactElement]; delay?: number}) {
  return <SubmenuTrigger delay={delay}>{children}</SubmenuTrigger>
}

function DropdownMenuSubTrigger({className, children, ...props}: DropdownMenuItemProps) {
  const {subTrigger} = dropdownMenu()
  return (
    <DropdownMenuItem data-slot="dropdown-menu-sub-trigger" className={[subTrigger(), className]} {...props}>
      {children}
      <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="ml-auto" />
    </DropdownMenuItem>
  )
}

function DropdownMenuSubContent<T extends object>({
  side = 'right',
  align = 'start',
  sideOffset = 0,
  ...props
}: DropdownMenuContentProps<T>) {
  return <DropdownMenuContent side={side} align={align} sideOffset={sideOffset} {...props} />
}

interface DropdownMenuRadioGroupProps {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
}

/** Single selection inside a menu (e.g. a theme picker). Items are `DropdownMenuRadioItem`s. */
function DropdownMenuRadioGroup({value, onValueChange, children}: DropdownMenuRadioGroupProps) {
  return (
    <MenuSection
      data-slot="dropdown-menu-radio-group"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={keys => {
        const [selected] = keys === 'all' ? [] : [...keys]
        if (selected !== undefined) onValueChange(String(selected as Key))
      }}
    >
      {children}
    </MenuSection>
  )
}

function DropdownMenuRadioItem({value, className, children, ...props}: DropdownMenuItemProps & {value: string}) {
  const {indicator} = dropdownMenu()
  return (
    <MenuItemPrimitive
      id={value}
      data-slot="dropdown-menu-radio-item"
      textValue={textOf(children)}
      className={dropdownMenuItem({hasIndicator: true, className})}
      {...props}
    >
      {({isSelected}) => (
        <>
          {children}
          <span className={indicator()}>{isSelected && <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />}</span>
        </>
      )}
    </MenuItemPrimitive>
  )
}

function DropdownMenuSeparator({className, ...props}: React.ComponentProps<typeof SeparatorPrimitive>) {
  const {separator} = dropdownMenu()
  return <SeparatorPrimitive data-slot="dropdown-menu-separator" className={cn(separator(), className)} {...props} />
}

function DropdownMenuShortcut({className, ...props}: React.ComponentProps<'span'>) {
  const {shortcut} = dropdownMenu()
  return <span data-slot="dropdown-menu-shortcut" className={cn(shortcut(), className)} {...props} />
}

/** Plain text of an item's children, for react-aria's type-to-select. */
function textOf(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ').replace(/\s+/g, ' ').trim()
  if (React.isValidElement(node)) return textOf((node.props as {children?: React.ReactNode}).children)
  return ''
}

export {
  dropdownMenu as dropdownMenuStyles,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
