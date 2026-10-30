import * as React from 'react'
import {tv, type VariantProps} from 'tailwind-variants'

const AlertContext = React.createContext<{variant: 'default' | 'destructive'}>({variant: 'default'})

const alert = tv({
  slots: {
    root: [
      'group/alert relative grid w-full gap-1',
      'rounded-lg border px-4 py-3',
      'text-left text-sm/relaxed',
      'has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-10',
      'has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2',
      "*:[svg]:row-span-2 *:[svg]:translate-y-1 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
    ],
    title:
      'text-base font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground',
    description: [
      'text-sm/relaxed text-balance text-muted-foreground md:text-pretty',
      '[&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
    ],
    action: 'absolute top-2.5 right-2.5',
  },
  variants: {
    variant: {
      default: {
        root: 'bg-card text-card-foreground',
      },
      destructive: {
        root: 'bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export function Alert({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alert>) {
  const {root} = alert({variant})
  return (
    <AlertContext.Provider value={{variant}}>
      <div data-slot="alert" role="alert" className={root({className})} {...props} />
    </AlertContext.Provider>
  )
}
Alert.variants = alert

export function AlertTitle({className, ...props}: React.ComponentProps<'div'>) {
  const {variant} = React.useContext(AlertContext)
  const {title} = alert({variant})
  return <div data-slot="alert-title" className={title({className})} {...props} />
}

export function AlertDescription({className, ...props}: React.ComponentProps<'div'>) {
  const {variant} = React.useContext(AlertContext)
  const {description} = alert({variant})
  return <div data-slot="alert-description" className={description({className})} {...props} />
}

export function AlertAction({className, ...props}: React.ComponentProps<'div'>) {
  const {variant} = React.useContext(AlertContext)
  const {action} = alert({variant})
  return <div data-slot="alert-action" className={action({className})} {...props} />
}
