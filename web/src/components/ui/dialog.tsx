'use client'

import {HotkeysProvider} from '@tanstack/react-hotkeys'
import {XIcon} from 'lucide-react'
import * as React from 'react'
import {
  Dialog as DialogPrimitive,
  Heading,
  ModalOverlay as ModalOverlayPrimitive,
  Modal as ModalPrimitive,
  type DialogProps as DialogPrimitiveProps,
  type ModalOverlayProps as ModalOverlayPrimitiveProps,
} from 'react-aria-components'
import {tv, cn} from 'tailwind-variants'

import {Button} from '#/components/ui/button.tsx'
import {type CreateOverlayProps} from '#/hooks/use-overlay.tsx'

const dialog = tv({
  slots: {
    overlay: [
      'fixed inset-0 isolate z-50 bg-black/80 duration-100',
      'supports-backdrop-filter:backdrop-blur-xs',
      'data-entering:animate-in data-entering:fade-in-0',
      'data-exiting:animate-out data-exiting:fade-out-0',
    ],
    content: [
      'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)]',
      '-translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4',
      'text-sm/relaxed text-popover-foreground ring-1 ring-foreground/10',
      'duration-100 outline-none',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
    ],
    header: ['flex flex-col gap-1'],
    footer: ['flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'],
    title: ['font-heading text-base font-medium'],
    description: [
      'text-sm/relaxed text-muted-foreground space-y-1',
      '*:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground',
    ],
  },
})

function DialogClose({
  className,
  variant = 'outline',
  size = 'default',
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button slot="close" data-slot="dialog-close" variant={variant} size={size} className={cn(className)} {...props} />
  )
}

function DialogOverlay({
  className,
  children,
  ...props
}: Omit<ModalOverlayPrimitiveProps, 'className' | 'children'> & {
  className?: string
  children?: React.ReactNode
}) {
  const {overlay} = dialog()
  return (
    <ModalOverlayPrimitive data-slot="dialog-overlay" className={cn(overlay(), className)} {...props}>
      {children}
    </ModalOverlayPrimitive>
  )
}

export interface DialogProps {
  className?: string
  children?: React.ReactNode
  showCloseButton?: boolean
  isDismissable?: boolean
}

function Dialog({
  className,
  children,
  showCloseButton = true,
  isDismissable = true,
  open,
  onOpenChange: onOpenChangeOverlay,
  onExitComplete,
  setReturnValue: _setReturnValue,
  setExitComplete: _setExitComplete,
}: DialogProps & CreateOverlayProps) {
  const {content} = dialog()
  const wasOpened = React.useRef(false)

  React.useEffect(() => {
    if (open) wasOpened.current = true
  }, [open])

  React.useEffect(() => {
    if (!open && wasOpened.current) {
      const timer = setTimeout(() => {
        onExitComplete?.()
      }, 200)
      return () => clearTimeout(timer)
    }
  }, [open, onExitComplete])

  const handleOpenChange = React.useCallback(
    (isOpen: boolean) => {
      if (!isOpen) {
        onOpenChangeOverlay?.({open: false})
      }
    },
    [onOpenChangeOverlay]
  )

  return (
    <DialogOverlay isDismissable={isDismissable} isOpen={open} onOpenChange={handleOpenChange}>
      <ModalPrimitive data-slot="dialog-content" className={cn(content(), className)}>
        <DialogPrimitive data-slot="dialog" className="[display:inherit] gap-[inherit] outline-none">
          {/* Suspends page hotkeys (e.g. list navigation) while the dialog is open. */}
          <HotkeysProvider scope="dialog" exclusive>
            {children}
          </HotkeysProvider>
          {showCloseButton && (
            <DialogClose variant="ghost" className="absolute top-2 right-2" size="icon-sm">
              <XIcon className="size-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
          )}
        </DialogPrimitive>
      </ModalPrimitive>
    </DialogOverlay>
  )
}

function DialogHeader({className, ...props}: React.ComponentProps<'div'>) {
  const {header} = dialog()
  return <div data-slot="dialog-header" className={cn(header(), className)} {...props} />
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  showCloseButton?: boolean
}) {
  const {footer} = dialog()
  return (
    <div data-slot="dialog-footer" className={cn(footer(), className)} {...props}>
      {children}
      {showCloseButton && <DialogClose variant="outline">Close</DialogClose>}
    </div>
  )
}

function DialogTitle({className, ...props}: Omit<React.ComponentProps<typeof Heading>, 'slot'>) {
  const {title} = dialog()
  return <Heading slot="title" data-slot="dialog-title" className={cn(title(), className)} {...props} />
}

function DialogDescription({className, ...props}: React.ComponentProps<'div'>) {
  const {description} = dialog()
  return <div data-slot="dialog-description" className={cn(description(), className)} {...props} />
}

export {
  type DialogPrimitiveProps,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
}
