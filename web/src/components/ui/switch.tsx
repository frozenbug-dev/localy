'use client'

import {Switch as SwitchPrimitive} from '@base-ui/react/switch'
import {tv, type VariantProps} from 'tailwind-variants'

const switchStyles = tv({
  slots: {
    root: [
      'peer relative inline-flex shrink-0 items-center rounded-full border border-transparent',
      'transition-all outline-none',
      'after:absolute after:-inset-x-3 after:-inset-y-2',
      'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
      'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
      'dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
      'data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    ],
    thumb: [
      'pointer-events-none block rounded-full bg-background ring-0 transition-transform',
      'dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground',
    ],
  },
  variants: {
    size: {
      sm: {
        root: 'h-3.5 w-6',
        thumb: 'size-3 data-checked:translate-x-[calc(100%-2px)] data-unchecked:translate-x-0',
      },
      default: {
        root: 'h-[16px] w-8',
        thumb: 'size-4 data-checked:translate-x-[calc(100%-2px)] data-unchecked:translate-x-0',
      },
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

function Switch({
  className,
  size = 'default',
  ...props
}: Omit<SwitchPrimitive.Root.Props, 'className'> & VariantProps<typeof switchStyles> & {className?: string}) {
  const {root, thumb} = switchStyles({size})
  return (
    <SwitchPrimitive.Root data-slot="switch" className={root({className})} {...props}>
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={thumb()} />
    </SwitchPrimitive.Root>
  )
}

export {Switch}
