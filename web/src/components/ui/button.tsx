import {AnimatePresence, motion} from 'motion/react'
import {Button as ButtonPrimitive, type ButtonProps as ButtonPrimitiveProps} from 'react-aria-components'
import {tv, type ClassValue, type VariantProps} from 'tailwind-variants'

import {Spinner} from './spinner'

const buttonVariants = tv({
  base: [
    'group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding',
    'text-xs/relaxed font-medium whitespace-nowrap',
    'transition-all outline-none select-none',
    'focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
    'active:not-aria-[haspopup]:translate-y-px',
    'disabled:pointer-events-none disabled:opacity-50',
    'aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20',
    'dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    "[&_svg:not([class*='size-'])]:size-4",
  ],
  variants: {
    variant: {
      default: ['border-primary-border bg-primary text-primary-foreground shadow-xs', 'hover:bg-primary/90'],
      outline: [
        'border-input bg-background text-foreground shadow-xs shadow-black/[0.03] dark:bg-input/30',
        'hover:border-input-hover hover:bg-muted hover:text-foreground dark:hover:bg-input/50',
        'aria-expanded:bg-muted aria-expanded:text-foreground',
      ],
      secondary: [
        'border-secondary-border bg-secondary-surface text-secondary-foreground',
        'hover:bg-secondary-surface-hover',
        'aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
      ],
      ghost: [
        'hover:bg-muted hover:text-foreground',
        'aria-expanded:bg-muted aria-expanded:text-foreground',
        'dark:hover:bg-muted/50',
      ],
      destructive: [
        'border-destructive-border bg-destructive-surface text-destructive',
        'hover:bg-destructive-surface-hover',
        'focus-visible:border-destructive-border focus-visible:ring-destructive-outline',
        'dark:bg-destructive-surface dark:hover:bg-destructive-surface-hover dark:focus-visible:ring-destructive-outline',
      ],
      link: ['text-primary underline-offset-4 hover:underline'],
    },
    size: {
      default: [
        'h-9 gap-1 px-3 text-sm/relaxed',
        'has-data-[icon=inline-end]:pr-1.5',
        'has-data-[icon=inline-start]:pl-1.5',
        "[&_svg:not([class*='size-'])]:size-3.5",
      ],
      xs: [
        'h-7 gap-1 rounded-sm px-2 text-xs',
        'has-data-[icon=inline-end]:pr-1.5',
        'has-data-[icon=inline-start]:pl-1.5',
        "[&_svg:not([class*='size-'])]:size-2.5",
      ],
      sm: [
        'h-8 gap-1 px-2 text-sm/relaxed',
        'has-data-[icon=inline-end]:pr-1.5',
        'has-data-[icon=inline-start]:pl-1.5',
        "[&_svg:not([class*='size-'])]:size-5",
      ],
      lg: [
        'h-10 gap-1 px-2.5 text-sm/relaxed',
        'has-data-[icon=inline-end]:pr-2',
        'has-data-[icon=inline-start]:pl-2',
        "[&_svg:not([class*='size-'])]:size-4",
      ],
      icon: ["size-9 [&_svg:not([class*='size-'])]:size-3.5"],
      'icon-xs': ["size-7 rounded-sm [&_svg:not([class*='size-'])]:size-2.5"],
      'icon-sm': ["size-8 [&_svg:not([class*='size-'])]:size-3"],
      'icon-lg': ["size-10 [&_svg:not([class*='size-'])]:size-4"],
    },
    rounded: {
      true: 'rounded-full',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
    rounded: false,
  },
})

type ButtonProps = Omit<ButtonPrimitiveProps, 'className' | 'children' | 'render'> &
  VariantProps<typeof buttonVariants> & {
    className?: ClassValue
    children?: React.ReactNode
    disabled?: boolean
    render?: React.ReactElement
  }

export function Button({
  className,
  children,
  isPending = false,
  disabled,
  variant = 'default',
  rounded = false,
  size = 'default',
  render: _render,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      isPending={isPending}
      isDisabled={disabled}
      className={buttonVariants({variant, size, rounded, className})}
      {...props}
    >
      <span className="relative grid grid-cols-1 items-center justify-items-center">
        <span className="invisible col-start-1 row-start-1 inline-flex items-center gap-1" aria-hidden="true">
          {children}
        </span>
        <span className="invisible col-start-1 row-start-1 inline-flex items-center gap-1" aria-hidden="true">
          <Spinner />
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={isPending ? 'spinner' : 'content'}
            className="col-start-1 row-start-1 inline-flex items-center gap-1"
            initial={{y: 12, opacity: 0}}
            animate={{y: 0, opacity: 1}}
            exit={{y: -12, opacity: 0}}
            transition={{duration: 0.15}}
          >
            {isPending ? <Spinner /> : children}
          </motion.span>
        </AnimatePresence>
      </span>
    </ButtonPrimitive>
  )
}
Button.variants = buttonVariants
