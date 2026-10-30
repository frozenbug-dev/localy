'use client'

import * as React from 'react'
import {
  DialogTrigger,
  Heading,
  Popover as PopoverPrimitive,
  type DialogTriggerProps,
  type PopoverProps as PopoverPrimitiveProps,
} from 'react-aria-components'
import {tv} from 'tailwind-variants'

const popoverStyles = tv({
  slots: {
    content: [
      'z-50 flex w-72 origin-(--trigger-anchor-point) flex-col gap-2.5',
      'rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10',
      'outline-hidden duration-100',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
      'data-[placement=bottom]:slide-in-from-top-2 data-[placement=left]:slide-in-from-right-2 data-[placement=right]:slide-in-from-left-2 data-[placement=top]:slide-in-from-bottom-2',
    ],
    header: ['flex flex-col gap-0.5 text-sm'],
    title: ['font-medium'],
    description: ['text-muted-foreground'],
  },
})

function PopoverTrigger({children, ...props}: DialogTriggerProps) {
  return (
    <DialogTrigger data-slot="popover-trigger" {...props}>
      {children}
    </DialogTrigger>
  )
}

function Popover({
  className,
  placement = 'bottom',
  offset = 4,
  crossOffset = 0,
  ...props
}: Omit<PopoverPrimitiveProps, 'className'> & {className?: string}) {
  const {content} = popoverStyles()
  return (
    <PopoverPrimitive
      data-slot="popover-content"
      placement={placement}
      offset={offset}
      crossOffset={crossOffset}
      className={content({className})}
      {...props}
    />
  )
}

function PopoverHeader({className, ...props}: React.ComponentProps<'div'>) {
  const {header} = popoverStyles()
  return <div data-slot="popover-header" className={header({className})} {...props} />
}

function PopoverTitle({className, ...props}: React.ComponentProps<typeof Heading>) {
  const {title} = popoverStyles()
  return <Heading data-slot="popover-title" className={title({className})} {...props} />
}

function PopoverDescription({className, ...props}: React.ComponentProps<'div'>) {
  const {description} = popoverStyles()
  return <div data-slot="popover-description" className={description({className})} {...props} />
}

export {Popover, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger}
