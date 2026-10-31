import {motion} from 'motion/react'
import {
  composeRenderProps,
  Radio as RadioPrimitive,
  RadioGroup as RadioGroupPrimitive,
  type RadioGroupProps,
  type RadioProps,
} from 'react-aria-components'
import {tv} from 'tailwind-variants'

const radioGroupStyles = tv({
  base: 'grid w-full gap-2',
})

const radioGroupItemStyles = tv({
  slots: {
    root: 'group/radio-group-item flex cursor-default items-center gap-2 text-sm data-disabled:opacity-50',
    circle: [
      'relative flex aspect-square size-4 shrink-0 items-center justify-center rounded-full border border-input',
      'transition-colors duration-150',
      'group-hover/radio-group-item:not-group-data-selected/radio-group-item:border-primary group-hover/radio-group-item:duration-0',
      'group-data-disabled/radio-group-item:cursor-not-allowed group-data-disabled/radio-group-item:hover:border-input',
      'group-data-focus-visible/radio-group-item:border-ring group-data-focus-visible/radio-group-item:ring-3 group-data-focus-visible/radio-group-item:ring-ring/50',
      'group-data-invalid/radio-group-item:border-destructive group-data-invalid/radio-group-item:ring-3 group-data-invalid/radio-group-item:ring-destructive/20',
      'dark:bg-input/30',
      'group-data-selected/radio-group-item:border-primary group-data-selected/radio-group-item:bg-primary',
    ],
    dot: 'size-2 rounded-full bg-primary-foreground',
  },
})

function RadioGroup({className, ...props}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={composeRenderProps(className, className => radioGroupStyles({className}))}
      {...props}
    />
  )
}

/** A radio with its label as children (the whole row is clickable). */
function RadioGroupItem({className, children, ...props}: RadioProps) {
  const {root, circle, dot} = radioGroupItemStyles()

  return (
    <RadioPrimitive
      data-slot="radio-group-item"
      className={composeRenderProps(className, className => root({className}))}
      {...props}
    >
      {composeRenderProps(children, (children, {isSelected}) => (
        <>
          <span data-slot="radio-group-indicator" className={circle()}>
            <motion.span
              className={dot()}
              initial={false}
              animate={{scale: isSelected ? 1 : 0, opacity: isSelected ? 1 : 0}}
              transition={{type: 'spring', stiffness: 350, damping: 25}}
            />
          </span>
          {children}
        </>
      ))}
    </RadioPrimitive>
  )
}

export {RadioGroup, RadioGroupItem}
