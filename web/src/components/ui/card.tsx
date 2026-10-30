import * as React from 'react'
import {tv} from 'tailwind-variants'

const CardContext = React.createContext<{size: 'default' | 'sm'}>({size: 'default'})

const card = tv({
  slots: {
    root: [
      'group/card flex flex-col gap-4 overflow-hidden',
      'rounded-lg bg-card py-4',
      'text-sm/relaxed text-card-foreground',
      'ring-1 ring-foreground/10',
      'has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-lg *:[img:last-child]:rounded-b-lg',
    ],
    header: [
      'group/card-header @container/card-header grid auto-rows-min items-start gap-1',
      'rounded-t-lg px-4',
      'has-data-[slot=card-action]:grid-cols-[1fr_auto]',
      'has-data-[slot=card-description]:grid-rows-[auto_auto]',
      '[.border-b]:pb-4',
    ],
    title: ['font-heading text-base font-medium'],
    description: ['text-sm/relaxed text-muted-foreground'],
    action: ['col-start-2 row-span-2 row-start-1 self-start justify-self-end -mt-1'],
    content: ['px-4'],
    footer: ['flex items-center rounded-b-lg px-4', '[.border-t]:pt-4'],
  },
  variants: {
    size: {
      default: {},
      sm: {},
    },
  },
  compoundSlots: [
    {
      slots: ['root'],
      size: 'sm',
      class: ['gap-3 py-3'],
    },
    {
      slots: ['header', 'content', 'footer'],
      size: 'sm',
      class: ['px-3'],
    },
    {
      slots: ['header'],
      size: 'sm',
      class: ['[.border-b]:pb-3'],
    },
    {
      slots: ['footer'],
      size: 'sm',
      class: ['[.border-t]:pt-3'],
    },
  ],
  defaultVariants: {
    size: 'default',
  },
})

export function Card({className, size = 'default', ...props}: React.ComponentProps<'div'> & {size?: 'default' | 'sm'}) {
  const {root} = card({size})
  return (
    <CardContext.Provider value={{size}}>
      <div data-slot="card" data-size={size} className={root({className})} {...props} />
    </CardContext.Provider>
  )
}
Card.variants = card

export function CardHeader({className, ...props}: React.ComponentProps<'div'>) {
  const {size} = React.useContext(CardContext)
  const {header} = card({size})
  return <div data-slot="card-header" className={header({className})} {...props} />
}

export function CardTitle({className, ...props}: React.ComponentProps<'div'>) {
  const {title} = card()
  return <div data-slot="card-title" className={title({className})} {...props} />
}

export function CardDescription({className, ...props}: React.ComponentProps<'div'>) {
  const {description} = card()
  return <div data-slot="card-description" className={description({className})} {...props} />
}

export function CardAction({className, ...props}: React.ComponentProps<'div'>) {
  const {action} = card()
  return <div data-slot="card-action" className={action({className})} {...props} />
}

export function CardContent({className, ...props}: React.ComponentProps<'div'>) {
  const {size} = React.useContext(CardContext)
  const {content} = card({size})
  return <div data-slot="card-content" className={content({className})} {...props} />
}

export function CardFooter({className, ...props}: React.ComponentProps<'div'>) {
  const {size} = React.useContext(CardContext)
  const {footer} = card({size})
  return <div data-slot="card-footer" className={footer({className})} {...props} />
}
