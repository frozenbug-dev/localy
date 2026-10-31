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

type ImageStatus = 'loading' | 'loaded' | 'error'

const AvatarImageContext = React.createContext<{
  status: ImageStatus
  setStatus: (status: ImageStatus) => void
} | null>(null)

function Avatar({
  className,
  size = 'default',
  children,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof avatarVariants>) {
  const {root} = avatarVariants({size})
  const [status, setStatus] = React.useState<ImageStatus>('loading')

  return (
    <AvatarImageContext.Provider value={{status, setStatus}}>
      <span data-slot="avatar" data-size={size} className={root({className})} {...props}>
        {children}
      </span>
    </AvatarImageContext.Provider>
  )
}

/** Hidden until it has loaded, so the fallback shows while loading and when the image fails. */
function AvatarImage({className, src, onLoad, onError, ...props}: React.ComponentProps<'img'>) {
  const {image} = avatarVariants()
  const context = React.useContext(AvatarImageContext)

  React.useEffect(() => {
    context?.setStatus(src ? 'loading' : 'error')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to a new source
  }, [src])

  if (!src || context?.status === 'error') return null

  return (
    <img
      data-slot="avatar-image"
      src={src}
      className={image({className: [context?.status === 'loaded' ? undefined : 'hidden', className]})}
      onLoad={event => {
        context?.setStatus('loaded')
        onLoad?.(event)
      }}
      onError={event => {
        context?.setStatus('error')
        onError?.(event)
      }}
      {...props}
    />
  )
}

function AvatarFallback({className, ...props}: React.ComponentProps<'span'>) {
  const {fallback} = avatarVariants()
  const context = React.useContext(AvatarImageContext)
  if (context?.status === 'loaded') return null

  return <span data-slot="avatar-fallback" className={fallback({className})} {...props} />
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
