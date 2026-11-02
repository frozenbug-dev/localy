import type {ReactNode} from 'react'

interface SettingsHeaderProps {
  title: string
  description?: ReactNode
}

export function SettingsHeader({title, description}: SettingsHeaderProps) {
  return (
    <div className="space-y-1.5 border-b pb-6">
      <h1 className="font-heading text-xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="text-muted-foreground text-sm">{description}</p>}
    </div>
  )
}
