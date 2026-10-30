import {mergeProps} from '@base-ui/react/merge-props'
import {useRender} from '@base-ui/react/use-render'
import * as React from 'react'
import {tv, type ClassValue, type VariantProps} from 'tailwind-variants'

import {Separator} from '#/components/ui/separator.tsx'

const itemStyles = tv({
  slots: {
    group: ['group/item-group flex w-full flex-col gap-2', 'has-data-[size=sm]:gap-1 has-data-[size=lg]:gap-3'],
    separator: 'my-2',
    item: [
      'group/item flex w-full flex-wrap items-center rounded-md border select-none',
      'text-xs/relaxed',
      'transition-colors duration-100 outline-none',
      'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
      '[a]:transition-colors [a]:hover:bg-muted',
    ],
    media: [
      'flex shrink-0 items-center justify-center gap-2',
      'group-has-data-[slot=item-description]/item:translate-y-0.5',
      'group-has-data-[slot=item-description]/item:self-start',
      '[&_svg]:pointer-events-none',
    ],
    content: [
      'flex flex-1 flex-col gap-0',
      'group-data-[size=sm]/item:gap-0.5',
      '[&+[data-slot=item-content]]:flex-none',
    ],
    title: [
      'line-clamp-1 flex w-fit items-center gap-2',
      'text-sm/relaxed leading-snug font-medium underline-offset-4',
    ],
    description: [
      'line-clamp-2 text-left',
      'text-sm/tight font-normal text-muted-foreground',
      '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
    ],
    actions: 'flex items-center gap-2',
    header: 'flex basis-full items-center justify-between gap-2',
    footer: 'flex basis-full items-center justify-between gap-2',
  },
  variants: {
    variant: {
      default: {
        item: 'border-transparent',
      },
      outline: {
        item: ['border-input', 'hover:border-input-hover'],
      },
      muted: {
        item: 'border-transparent bg-muted/50',
      },
    },
    size: {
      sm: {
        item: ['gap-2 px-2.5 py-2', 'in-data-[slot=dropdown-menu-content]:p-0'],
      },
      default: {
        item: 'gap-2.5 px-3 py-2.5',
      },
      lg: {
        item: 'gap-3 px-4 py-3',
      },
    },
    mediaVariant: {
      default: {
        media: 'bg-transparent',
      },
      icon: {
        media: "[&_svg:not([class*='size-'])]:size-4",
      },
      image: {
        media: [
          'size-8 overflow-hidden rounded-sm',
          'group-data-[size=sm]/item:size-6',
          'group-data-[size=lg]/item:size-10',
          '[&_img]:size-full [&_img]:object-cover',
        ],
      },
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
    mediaVariant: 'default',
  },
})

type ItemVariants = VariantProps<typeof itemStyles>

function ItemGroup({className, ...props}: React.ComponentProps<'div'>) {
  const {group} = itemStyles()
  return <div role="list" data-slot="item-group" className={group({className})} {...props} />
}

function ItemSeparator({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Separator>, 'className'> & {className?: ClassValue}) {
  const {separator} = itemStyles()
  return <Separator data-slot="item-separator" orientation="horizontal" className={separator({className})} {...props} />
}

function Item({
  className,
  variant = 'default',
  size = 'default',
  render,
  ...props
}: useRender.ComponentProps<'div'> & ItemVariants) {
  const {item} = itemStyles({variant, size})
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: item({className}),
      },
      props
    ),
    render,
    state: {
      slot: 'item',
      variant,
      size,
    },
  })
}

function ItemMedia({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {variant?: ItemVariants['mediaVariant']}) {
  const {media} = itemStyles({mediaVariant: variant})
  return <div data-slot="item-media" data-variant={variant} className={media({className})} {...props} />
}

function ItemContent({className, ...props}: React.ComponentProps<'div'>) {
  const {content} = itemStyles()
  return <div data-slot="item-content" className={content({className})} {...props} />
}

function ItemTitle({className, ...props}: React.ComponentProps<'div'>) {
  const {title} = itemStyles()
  return <div data-slot="item-title" className={title({className})} {...props} />
}

function ItemDescription({className, ...props}: React.ComponentProps<'p'>) {
  const {description} = itemStyles()
  return <p data-slot="item-description" className={description({className})} {...props} />
}

function ItemActions({className, ...props}: React.ComponentProps<'div'>) {
  const {actions} = itemStyles()
  return <div data-slot="item-actions" className={actions({className})} {...props} />
}

function ItemHeader({className, ...props}: React.ComponentProps<'div'>) {
  const {header} = itemStyles()
  return <div data-slot="item-header" className={header({className})} {...props} />
}

function ItemFooter({className, ...props}: React.ComponentProps<'div'>) {
  const {footer} = itemStyles()
  return <div data-slot="item-footer" className={footer({className})} {...props} />
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}
