import type {ReactNode} from 'react'

interface SettingsHeaderProps {
  title: string
  description?: ReactNode
}

export function SettingsHeader({title, description}: SettingsHeaderProps) {
  return (
    <div className="space-y-2">
      <h1 className="font-heading text-2xl font-medium">{title}</h1>
      {description && <p className="text-muted-foreground">{description}</p>}
    </div>
  )
}
