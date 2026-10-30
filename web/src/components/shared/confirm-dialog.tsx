import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'

import {Button} from '../ui/button'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '../ui/dialog'

interface ConfirmDialogProps {
  title: string
  description?: string
  cancelLabel?: string
  confirmLabel?: string
  variant?: 'default' | 'destructive'
}

function ConfirmDialog({
  open,
  onOpenChange,
  onExitComplete,
  setReturnValue,
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  variant = 'default',
}: CreateOverlayProps & ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-sm">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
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
          variant={variant === 'destructive' ? 'destructive' : 'default'}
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

export const confirmDialog = createOverlay(ConfirmDialog)
