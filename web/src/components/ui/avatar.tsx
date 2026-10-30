import {Avatar as AvatarPrimitive} from '@base-ui/react/avatar'
import * as React from 'react'
import {tv, type VariantProps} from 'tailwind-variants'

const avatarVariants = tv({
  slots: {
    root: [
      'group/avatar relative flex shrink-0 rounded-full select-none',
      'after:absolute after:inset-0 after:rounded-full',
      'after:border after:border-border after:mix-blend-darken',
      'dark:after:mix-blend-lighten',
    ],
    image: ['aspect-square size-full rounded-full object-cover'],
    fallback: [
      'flex size-full items-center justify-center rounded-full',
      'bg-muted text-sm text-muted-foreground',
      'group-data-[size=sm]/avatar:text-xs',
    ],
    badge: [
      'absolute right-0 bottom-0 z-10',
      'inline-flex items-center justify-center rounded-full',
      'bg-primary text-primary-foreground bg-blend-color',
      'ring-2 ring-background select-none',
      'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
      'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
      'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
    ],
    group: ['group/avatar-group flex -space-x-2', '*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background'],
    groupCount: [
      'relative flex shrink-0 items-center justify-center rounded-full',
      'size-8 bg-muted text-xs/relaxed text-muted-foreground ring-2 ring-background',
      'group-has-data-[size=lg]/avatar-group:size-10',
      'group-has-data-[size=sm]/avatar-group:size-6',
      '[&>svg]:size-4',
      'group-has-data-[size=lg]/avatar-group:[&>svg]:size-5',
      'group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
    ],
  },
  variants: {
    size: {
      default: {root: 'size-8'},
      sm: {root: 'size-6'},
      lg: {root: 'size-10'},
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

function Avatar({
  className,
  size = 'default',
  ...props
}: Omit<AvatarPrimitive.Root.Props, 'className'> & VariantProps<typeof avatarVariants> & {className?: string}) {
  const {root} = avatarVariants({size})
  return <AvatarPrimitive.Root data-slot="avatar" data-size={size} className={root({className})} {...props} />
}

function AvatarImage({className, ...props}: Omit<AvatarPrimitive.Image.Props, 'className'> & {className?: string}) {
  const {image} = avatarVariants()
  return <AvatarPrimitive.Image data-slot="avatar-image" className={image({className})} {...props} />
}

function AvatarFallback({
  className,
  ...props
}: Omit<AvatarPrimitive.Fallback.Props, 'className'> & {
  className?: string
}) {
  const {fallback} = avatarVariants()
  return <AvatarPrimitive.Fallback data-slot="avatar-fallback" className={fallback({className})} {...props} />
}

function AvatarBadge({className, ...props}: React.ComponentProps<'span'>) {
  const {badge} = avatarVariants()
  return <span data-slot="avatar-badge" className={badge({className})} {...props} />
}

function AvatarGroup({className, ...props}: React.ComponentProps<'div'>) {
  const {group} = avatarVariants()
  return <div data-slot="avatar-group" className={group({className})} {...props} />
}

function AvatarGroupCount({className, ...props}: React.ComponentProps<'div'>) {
  const {groupCount} = avatarVariants()
  return <div data-slot="avatar-group-count" className={groupCount({className})} {...props} />
}

export {Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarBadge, avatarVariants}
