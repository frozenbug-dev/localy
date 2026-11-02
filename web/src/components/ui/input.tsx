import * as React from 'react'
import {composeRenderProps, Input as InputPrimitive} from 'react-aria-components'
import {tv, type VariantProps} from 'tailwind-variants'

const input = tv({
  base: [
    'w-full min-w-0 rounded-md py-0.5',
    'border border-input hover:border-input-hover',
    'bg-background shadow-xs shadow-black/[0.03] dark:bg-input/30',
    'text-sm md:text-sm/relaxed',
    'transition-colors outline-none',
    'placeholder:text-muted-foreground',
    'file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm/relaxed file:font-medium file:text-foreground',
    'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
    'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
    'dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
  ],
  variants: {
    size: {
      sm: 'h-8 px-2',
      default: 'h-9 px-3',
      lg: 'h-10 px-4',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type InputVariants = VariantProps<typeof input>

export function Input({
  className,
  size = 'default',
  type,
  ...props
}: Omit<React.ComponentProps<typeof InputPrimitive>, 'size'> & InputVariants) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={composeRenderProps(className, className => input({size, className}))}
      {...props}
    />
  )
}
