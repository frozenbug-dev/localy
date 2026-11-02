import {CommentAdd01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {Button as ButtonPrimitive} from 'react-aria-components'
import {cn} from 'tailwind-variants'

import {commentsButtonLabel, CommentsPopover, OpenThreadDot} from './comments-popover'

interface CellCommentsProps {
  keyId: string
  languageId: string
  label: string
  hasOpenThread: boolean
}

/**
 * Sits in the top-right corner of a translation cell (a `group/cell`): a yellow dot while the cell has an open thread,
 * otherwise a button to start one that appears on hover or focus. Either opens the cell's comments.
 */
export function CellComments({keyId, languageId, label, hasOpenThread}: CellCommentsProps) {
  return (
    // Clicks inside the popover bubble through React's tree to the cell, which would start editing it.
    <div className="absolute top-0 right-0" onClick={event => event.stopPropagation()}>
      <CommentsPopover keyId={keyId} languageId={languageId} label={label} placement="right top">
        <ButtonPrimitive
          aria-label={commentsButtonLabel(label, hasOpenThread)}
          className={cn(
            'group/comments flex size-8 items-start justify-end p-1.5 outline-none',
            !hasOpenThread &&
              'opacity-0 group-hover/cell:opacity-100 group-focus-within/cell:opacity-100 aria-expanded:opacity-100'
          )}
        >
          {hasOpenThread ? (
            <OpenThreadDot />
          ) : (
            <HugeiconsIcon
              icon={CommentAdd01Icon}
              className="text-muted-foreground group-hover/comments:text-foreground group-focus-visible/comments:text-foreground size-3.5"
            />
          )}
        </ButtonPrimitive>
      </CommentsPopover>
    </div>
  )
}
