import type {Meta, StoryObj} from '@storybook/tanstack-react'
import * as React from 'react'

import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'

import {Button} from './button'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from './dialog'

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

function ErrorDialog({
  open,
  onOpenChange,
  onExitComplete,
  setReturnValue,
  title = 'Error',
  description = 'An unexpected error occurred. Please try again.',
  cancelLabel = 'Cancel',
  confirmLabel = 'Delete',
}: CreateOverlayProps & {
  title?: string
  description?: string
  cancelLabel?: string
  confirmLabel?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button
          variant="outline"
          onPress={() => {
            setReturnValue?.('cancelled')
            onOpenChange?.({open: false})
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          variant="destructive"
          onPress={() => {
            setReturnValue?.('confirmed')
            onOpenChange?.({open: false})
          }}
        >
          {confirmLabel}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

const errorDialog = createOverlay(ErrorDialog)

export const Default: Story = {
  args: {},
  render: () => {
    const [result, setResult] = React.useState<string | null>(null)

    return (
      <>
        <Button
          variant="destructive"
          onPress={async () => {
            setResult(null)
            const value = await errorDialog.open('error-1', {
              title: 'Delete account',
              description:
                'Are you sure you want to delete your account? All of your data will be permanently removed.',
            })
            setResult(value)
          }}
        >
          Delete account
        </Button>
        {result && (
          <p className="mt-2 text-sm text-muted-foreground">
            {result === 'confirmed' ? 'Account deleted.' : 'Deletion cancelled.'}
          </p>
        )}
        <errorDialog.Viewport />
      </>
    )
  },
}
