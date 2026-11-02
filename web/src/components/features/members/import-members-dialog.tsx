import {Download04Icon, Upload02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useRef, type ChangeEvent} from 'react'

import {ResultStat} from '#/components/blocks/result-stat'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useImportMembers} from '#/lib/api/members'

import {Button} from '../../ui/button'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '../../ui/dialog'
import {downloadMemberImportTemplate} from './member-import-template'

const ACCEPTED_EXTENSIONS = ['.csv', '.xlsx']

function ImportMembersDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {importFromFile, isPending, data, error, reset} = useImportMembers()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    importFromFile(file)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-xl">
      <DialogHeader>
        <DialogTitle>Import members</DialogTitle>
        <DialogDescription>
          <p>Upload a CSV or XLSX file to add members to your organization.</p>
          <p>
            Required columns: <code>Full Name</code>, <code>Email</code>.
          </p>
          <p>Members with an existing account are added immediately; others receive an invitation.</p>
        </DialogDescription>
      </DialogHeader>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(',')}
        className="hidden"
        onChange={handleFileChange}
      />

      <DownloadTemplateButton />

      {!data && !error && (
        <div className="flex items-center justify-center rounded-md border border-dashed p-8">
          <Button
            variant="outline"
            onClick={() => {
              reset()
              fileInputRef.current?.click()
            }}
            isPending={isPending}
          >
            <HugeiconsIcon icon={Upload02Icon} strokeWidth={2} className="size-4" />
            Upload
          </Button>
        </div>
      )}

      {isPending && <p className="text-sm text-muted-foreground">Importing members, this may take a moment&hellip;</p>}

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error.message}
        </div>
      )}

      {data && (
        <div className="space-y-2 text-sm">
          <div className="flex gap-4">
            <ResultStat label="Imported" value={data.imported} />
            <ResultStat label="Invited" value={data.invited} />
            <ResultStat label="Skipped" value={data.skipped} />
          </div>

          {data.errors.length > 0 && (
            <div className="max-h-40 overflow-auto rounded-md border p-3">
              <p className="mb-2 font-medium">Errors</p>
              <ul className="space-y-1 text-muted-foreground">
                {data.errors.map(({row, email, reason}) => (
                  <li key={`${row}-${email}`}>
                    Row {row}
                    {email ? ` (${email})` : ''}: {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button
            variant="outline"
            onClick={() => {
              reset()
              fileInputRef.current?.click()
            }}
          >
            <HugeiconsIcon icon={Upload02Icon} strokeWidth={2} className="size-4" />
            Import another file
          </Button>
        </div>
      )}

      <DialogFooter>
        <Button
          variant="outline"
          onPress={() => {
            reset()
            onOpenChange?.({open: false})
          }}
        >
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

function DownloadTemplateButton() {
  return (
    <button
      type="button"
      onClick={() => void downloadMemberImportTemplate()}
      className="text-foreground inline-flex w-fit items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
    >
      <HugeiconsIcon icon={Download04Icon} strokeWidth={2} className="size-3.5" />
      Download template
    </button>
  )
}

export const importMembersDialog = createOverlay(ImportMembersDialog)
