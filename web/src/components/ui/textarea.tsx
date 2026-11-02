import * as React from 'react'
import {composeRenderProps, TextArea as TextareaPrimitive} from 'react-aria-components'
import {tv, type VariantProps} from 'tailwind-variants'

const textarea = tv({
  base: [
    'flex field-sizing-content min-h-16 w-full rounded-lg',
    'border border-input hover:border-input-hover',
    'bg-background shadow-xs shadow-black/3 dark:bg-input/30',
    'text-sm md:text-sm/relaxed',
    'transition-colors outline-none',
    'placeholder:text-muted-foreground',
    'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
    'dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
  ],
  variants: {
    size: {
      sm: 'px-2 py-1.5',
      default: 'px-3 py-2',
      lg: 'px-4 py-2.5',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type TextareaVariants = VariantProps<typeof textarea>

export function Textarea({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<typeof TextareaPrimitive> & TextareaVariants) {
  return (
    <TextareaPrimitive
      data-slot="textarea"
      className={composeRenderProps(className, className => textarea({size, className}))}
      {...props}
    />
  )
}
