import type {ReactNode} from 'react'

interface SettingsPageProps {
  children: ReactNode
}

export function SettingsPage({children}: SettingsPageProps) {
  return <div className="mx-auto w-full max-w-2xl space-y-6 pt-16 pb-16">{children}</div>
}
