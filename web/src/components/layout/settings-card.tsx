import type {ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '#/components/ui/card'

interface SettingsCardProps {
  title: string
  description?: string
  /** Actions row under the content, e.g. a form's submit button. */
  footer?: ReactNode
  variant?: 'default' | 'destructive'
  children: ReactNode
}

export function SettingsCard({title, description, footer, variant = 'default', children}: SettingsCardProps) {
  return (
    <Card className={cn(variant === 'destructive' && 'border-destructive/30')}>
      <CardHeader>
        <CardTitle className={cn(variant === 'destructive' && 'text-destructive')}>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
      {footer && (
        <CardFooter
          className={cn(
            'justify-end gap-2 border-t',
            variant === 'destructive' && 'border-destructive/20 bg-destructive/5'
          )}
        >
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
