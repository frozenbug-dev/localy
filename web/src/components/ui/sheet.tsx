import {Cancel01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import * as React from 'react'
import {
  Dialog as DialogPrimitive,
  Heading,
  Modal as ModalPrimitive,
  ModalOverlay as ModalOverlayPrimitive,
} from 'react-aria-components'
import {tv, cn} from 'tailwind-variants'

import {Button} from '#/components/ui/button.tsx'

const sheet = tv({
  slots: {
    overlay: [
      'fixed inset-0 z-50 bg-black/80 supports-backdrop-filter:backdrop-blur-xs',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:duration-150',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:duration-150',
    ],
    content: [
      'fixed z-50 flex flex-col bg-popover bg-clip-padding outline-none',
      'text-xs/relaxed text-popover-foreground shadow-lg',
      'data-entering:animate-in data-entering:duration-200 data-entering:ease-out',
      'data-exiting:animate-out data-exiting:duration-200 data-exiting:ease-in',
    ],
    header: ['flex flex-col gap-1.5 p-6'],
    footer: ['mt-auto flex flex-col gap-2 p-6'],
    title: ['font-heading text-sm font-medium text-foreground'],
    description: ['text-xs/relaxed text-muted-foreground'],
  },
  variants: {
    side: {
      top: {content: 'inset-x-0 top-0 h-auto border-b data-entering:slide-in-from-top data-exiting:slide-out-to-top'},
      bottom: {
        content:
          'inset-x-0 bottom-0 h-auto border-t data-entering:slide-in-from-bottom data-exiting:slide-out-to-bottom',
      },
      left: {
        content:
          'inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm data-entering:slide-in-from-left data-exiting:slide-out-to-left',
      },
      right: {
        content:
          'inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-entering:slide-in-from-right data-exiting:slide-out-to-right',
      },
    },
  },
  defaultVariants: {
    side: 'right',
  },
})

const SheetContext = React.createContext<{open: boolean; setOpen: (open: boolean) => void} | null>(null)

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

/** A controlled side panel (react-aria Modal): render a `SheetContent` inside. */
function Sheet({open, onOpenChange, children}: SheetProps) {
  return <SheetContext.Provider value={{open, setOpen: onOpenChange}}>{children}</SheetContext.Provider>
}

function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: Omit<React.ComponentProps<'div'>, 'children'> & {
  children?: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean
}) {
  const context = React.useContext(SheetContext)
  const {overlay, content} = sheet({side})

  return (
    <ModalOverlayPrimitive
      data-slot="sheet-overlay"
      isDismissable
      isOpen={context?.open}
      onOpenChange={context?.setOpen}
      className={overlay()}
    >
      <ModalPrimitive data-slot="sheet-content" data-side={side} className={cn(content(), className)} {...props}>
        <DialogPrimitive className="flex h-full flex-col outline-none">
          {children}
          {showCloseButton && (
            <Button slot="close" variant="ghost" className="absolute top-4 right-4" size="icon-sm">
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
              <span className="sr-only">Close</span>
            </Button>
          )}
        </DialogPrimitive>
      </ModalPrimitive>
    </ModalOverlayPrimitive>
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

function SheetTitle({className, ...props}: React.ComponentProps<typeof Heading>) {
  const {title} = sheet()
  return <Heading slot="title" data-slot="sheet-title" className={cn(title(), className)} {...props} />
}

function SheetDescription({className, ...props}: React.ComponentProps<'p'>) {
  const {description} = sheet()
  return <p data-slot="sheet-description" className={cn(description(), className)} {...props} />
}

export {Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription}
