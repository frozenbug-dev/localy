import {Dialog as SheetPrimitive} from '@base-ui/react/dialog'
import {Cancel01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import * as React from 'react'
import {tv, cn} from 'tailwind-variants'

import {Button} from '#/components/ui/button.tsx'

const sheet = tv({
  slots: {
    overlay: [
      'fixed inset-0 z-50 bg-black/80 transition-opacity duration-150',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
      'supports-backdrop-filter:backdrop-blur-xs',
    ],
    content: [
      'fixed z-50 flex flex-col bg-popover bg-clip-padding',
      'text-xs/relaxed text-popover-foreground shadow-lg',
      'transition duration-200 ease-in-out',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
    ],
    header: ['flex flex-col gap-1.5 p-6'],
    footer: ['mt-auto flex flex-col gap-2 p-6'],
    title: ['font-heading text-sm font-medium text-foreground'],
    description: ['text-xs/relaxed text-muted-foreground'],
  },
  variants: {
    side: {
      top: {
        content: [
          'inset-x-0 top-0 h-auto border-b',
          'data-ending-style:translate-y-[-2.5rem]',
          'data-starting-style:translate-y-[-2.5rem]',
        ],
      },
      bottom: {
        content: [
          'inset-x-0 bottom-0 h-auto border-t',
          'data-ending-style:translate-y-[2.5rem]',
          'data-starting-style:translate-y-[2.5rem]',
        ],
      },
      left: {
        content: [
          'inset-y-0 left-0 h-full w-3/4 border-r',
          'sm:max-w-sm',
          'data-ending-style:translate-x-[-2.5rem]',
          'data-starting-style:translate-x-[-2.5rem]',
        ],
      },
      right: {
        content: [
          'inset-y-0 right-0 h-full w-3/4 border-l',
          'sm:max-w-sm',
          'data-ending-style:translate-x-[2.5rem]',
          'data-starting-style:translate-x-[2.5rem]',
        ],
      },
    },
  },
  defaultVariants: {
    side: 'right',
  },
})

function Sheet({...props}: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({...props}: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({...props}: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({...props}: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({className, ...props}: SheetPrimitive.Backdrop.Props) {
  const {overlay} = sheet()
  return <SheetPrimitive.Backdrop data-slot="sheet-overlay" className={cn(overlay(), className)} {...props} />
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
}) {
  const {content} = sheet({side})
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup data-slot="sheet-content" data-side={side} className={cn(content(), className)} {...props}>
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={<Button variant="ghost" className="absolute top-4 right-4" size="icon-sm" />}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({className, ...props}: React.ComponentProps<'div'>) {
  const {header} = sheet()
  return <div data-slot="sheet-header" className={cn(header(), className)} {...props} />
}

function SheetFooter({className, ...props}: React.ComponentProps<'div'>) {
  const {footer} = sheet()
  return <div data-slot="sheet-footer" className={cn(footer(), className)} {...props} />
}

function SheetTitle({className, ...props}: SheetPrimitive.Title.Props) {
  const {title} = sheet()
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn(title(), className)} {...props} />
}

function SheetDescription({className, ...props}: SheetPrimitive.Description.Props) {
  const {description} = sheet()
  return (
    <SheetPrimitive.Description data-slot="sheet-description" className={cn(description(), className)} {...props} />
  )
}

export {Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription}
