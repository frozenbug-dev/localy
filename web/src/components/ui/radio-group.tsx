'use client'

import {Radio as RadioPrimitive} from '@base-ui/react/radio'
import {RadioGroup as RadioGroupPrimitive} from '@base-ui/react/radio-group'
import {motion} from 'motion/react'
import {tv} from 'tailwind-variants'

const radioGroupStyles = tv({
  base: 'grid w-full gap-2',
})

const radioGroupItemStyles = tv({
  slots: {
    root: [
      'group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input outline-none',
      'after:absolute after:-inset-x-3 after:-inset-y-2',
      'transition-colors duration-150',
      'data-unchecked:hover:border-primary data-unchecked:hover:duration-0',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:border-input',
      'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
      'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary',
      'dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
      'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground',
      'dark:data-checked:bg-primary',
    ],
    indicator: 'flex size-4 items-center justify-center',
    dot: 'absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground',
  },
})

function RadioGroup({className, ...props}: Omit<RadioGroupPrimitive.Props, 'className'> & {className?: string}) {
  return <RadioGroupPrimitive data-slot="radio-group" className={radioGroupStyles({className})} {...props} />
}

function RadioGroupItem({className, ...props}: Omit<RadioPrimitive.Root.Props, 'className'> & {className?: string}) {
  const {root, indicator, dot} = radioGroupItemStyles()

  return (
    <RadioPrimitive.Root data-slot="radio-group-item" className={root({className})} {...props}>
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className={indicator()}
        keepMounted
        render={(indicatorProps, state) => (
          <motion.span
            {...(indicatorProps as any)}
            className={dot()}
            initial={false}
            animate={{scale: state.checked ? 1 : 0, opacity: state.checked ? 1 : 0}}
            transition={{type: 'spring', stiffness: 350, damping: 25}}
          />
        )}
      />
    </RadioPrimitive.Root>
  )
}

export {RadioGroup, RadioGroupItem}
