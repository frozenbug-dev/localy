import {ClipboardCopyIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {toast} from 'sonner'

import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from '#/components/ui/input-group'

interface CopyFieldProps {
  value: string
  /** Names the field for screen readers. */
  label: string
  className?: string
}

/** A read-only value with a button that copies it, e.g. a callback URL or a secret shown once. */
export function CopyField({value, label, className}: CopyFieldProps) {
  return (
    <InputGroup className={className}>
      <InputGroupInput readOnly value={value} aria-label={label} className="font-mono" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          onClick={() => {
            void navigator.clipboard.writeText(value)
            toast.success('Copied to clipboard')
          }}
        >
          <HugeiconsIcon icon={ClipboardCopyIcon} strokeWidth={2} className="size-4" />
          Copy
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
