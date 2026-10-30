import type {ReactNode} from 'react'

interface PageToolbarProps {
  title?: string
  children?: ReactNode
  actions?: ReactNode
}

/** The dense bar at the top of project pages: optional title, filters as children, actions on the right. */
export function PageToolbar({title, children, actions}: PageToolbarProps) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
      {title && <h1 className="text-sm font-medium">{title}</h1>}
      {children}
      {actions && <div className="ml-auto flex items-center gap-1.5">{actions}</div>}
    </div>
  )
}
