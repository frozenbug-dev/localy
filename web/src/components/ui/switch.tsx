import type {ReactNode} from 'react'
import {composeRenderProps, Switch as SwitchPrimitive, type SwitchProps} from 'react-aria-components'
import {tv, type VariantProps} from 'tailwind-variants'

const switchStyles = tv({
  slots: {
    root: [
      'group/switch peer inline-flex shrink-0 cursor-default items-center gap-2 outline-none',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    ],
    track: [
      'relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all',
      'after:absolute after:-inset-x-3 after:-inset-y-2',
      'group-data-focus-visible/switch:border-ring group-data-focus-visible/switch:ring-2 group-data-focus-visible/switch:ring-ring/30',
      'group-data-invalid/switch:border-destructive group-data-invalid/switch:ring-2 group-data-invalid/switch:ring-destructive/20',
      'group-data-selected/switch:bg-primary group-not-data-selected/switch:bg-input dark:group-not-data-selected/switch:bg-input/80',
    ],
    thumb: [
      'pointer-events-none block rounded-full bg-background ring-0 transition-transform',
      'dark:group-data-selected/switch:bg-primary-foreground dark:group-not-data-selected/switch:bg-foreground',
    ],
  },
  variants: {
    size: {
      sm: {
        track: 'h-3.5 w-6',
        thumb: 'size-3 translate-x-0 group-data-selected/switch:translate-x-[calc(100%-2px)]',
      },
      default: {
        track: 'h-[16px] w-8',
        thumb: 'size-4 translate-x-0 group-data-selected/switch:translate-x-[calc(100%-2px)]',
      },
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

interface SwitchComponentProps extends Omit<SwitchProps, 'children'>, VariantProps<typeof switchStyles> {
  /** Visible label next to the switch; clicking it toggles the switch. Without it, pass `aria-label`. */
  children?: ReactNode
}

function Switch({className, size = 'default', children, ...props}: SwitchComponentProps) {
  const {root, track, thumb} = switchStyles({size})
  return (
    <SwitchPrimitive
      data-slot="switch"
      className={composeRenderProps(className, className => root({className}))}
      {...props}
    >
      <span data-slot="switch-track" className={track()}>
        <span data-slot="switch-thumb" className={thumb()} />
      </span>
      {children}
    </SwitchPrimitive>
  )
}

Switch.variants = switchStyles

export {Switch}
