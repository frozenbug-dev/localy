import {Dialog, DialogDescription, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'

import {LanguagesManager} from '../projects/languages-manager'

function ManageLanguagesDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Languages</DialogTitle>
        <DialogDescription>The base language is the source the other languages are translated from.</DialogDescription>
      </DialogHeader>
      <LanguagesManager />
    </Dialog>
  )
}

export const manageLanguagesDialog = createOverlay(ManageLanguagesDialog)
