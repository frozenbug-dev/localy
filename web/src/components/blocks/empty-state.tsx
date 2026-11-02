import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import type {ReactNode} from 'react'
import {cn} from 'tailwind-variants'

interface EmptyStateProps {
  icon: IconSvgElement
  title: string
  description?: ReactNode
  /** E.g. a "Create" button. */
  action?: ReactNode
  className?: string
}

/** Centered placeholder for an empty list or grid: icon tile, title, one muted line. */
export function EmptyState({icon, title, description, action, className}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-12 text-center', className)}>
      <span className="flex size-9 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground">
        <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-medium">{title}</p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
