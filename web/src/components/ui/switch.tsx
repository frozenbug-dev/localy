import {composeRenderProps, Switch as SwitchPrimitive, type SwitchProps} from 'react-aria-components'
import {tv, type VariantProps} from 'tailwind-variants'

const switchStyles = tv({
  slots: {
    root: [
      'group/switch peer relative inline-flex shrink-0 cursor-default items-center rounded-full border border-transparent',
      'transition-all outline-none',
      'after:absolute after:-inset-x-3 after:-inset-y-2',
      'data-focus-visible:border-ring data-focus-visible:ring-2 data-focus-visible:ring-ring/30',
      'data-invalid:border-destructive data-invalid:ring-2 data-invalid:ring-destructive/20',
      'data-selected:bg-primary not-data-selected:bg-input dark:not-data-selected:bg-input/80',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    ],
    thumb: [
      'pointer-events-none block rounded-full bg-background ring-0 transition-transform',
      'dark:group-data-selected/switch:bg-primary-foreground dark:group-not-data-selected/switch:bg-foreground',
    ],
  },
  variants: {
    size: {
      sm: {
        root: 'h-3.5 w-6',
        thumb: 'size-3 translate-x-0 group-data-selected/switch:translate-x-[calc(100%-2px)]',
      },
      default: {
        root: 'h-[16px] w-8',
        thumb: 'size-4 translate-x-0 group-data-selected/switch:translate-x-[calc(100%-2px)]',
      },
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

function Switch({className, size = 'default', ...props}: SwitchProps & VariantProps<typeof switchStyles>) {
  const {root, thumb} = switchStyles({size})
  return (
    <SwitchPrimitive
      data-slot="switch"
      className={composeRenderProps(className, className => root({className}))}
      {...props}
    >
      <span data-slot="switch-thumb" className={thumb()} />
    </SwitchPrimitive>
  )
}

Switch.variants = switchStyles

export {Switch}
