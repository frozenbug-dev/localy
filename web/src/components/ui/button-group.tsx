import {tv, type VariantProps} from 'tailwind-variants'

const buttonGroup = tv({
  slots: {
    root: [
      'flex w-fit items-stretch',
      '*:focus-visible:relative',
      '*:focus-visible:z-10',
      'has-[>[data-slot=button-group]]:gap-2',
      'has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-lg',
      "[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit",
      '[&>input]:flex-1',
    ],
    text: [
      'flex items-center gap-2 rounded-lg border bg-muted/50 px-2.5 text-muted-foreground',
      'text-sm font-normal',
      '[&_svg]:pointer-events-none',
      "[&_svg:not([class*='size-'])]:size-4",
    ],
  },
  variants: {
    orientation: {
      horizontal: {
        root: [
          '*:data-slot:rounded-r-none',
          '[&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-lg!',
          '[&>[data-slot]~[data-slot]]:rounded-l-none',
          '[&>[data-slot]~[data-slot]]:border-l-0',
        ],
      },
      vertical: {
        root: [
          'flex-col',
          '*:data-slot:rounded-b-none',
          '[&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg!',
          '[&>[data-slot]~[data-slot]]:rounded-t-none',
          '[&>[data-slot]~[data-slot]]:border-t-0',
        ],
      },
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})

type ButtonGroupVariants = VariantProps<typeof buttonGroup>

function ButtonGroup({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<'div'> & ButtonGroupVariants) {
  const {root} = buttonGroup({orientation})
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={root({className})}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: React.ComponentProps<'div'> & {
  render?: (props: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) => React.ReactNode
}) {
  const {text} = buttonGroup()
  if (render) {
    return render({
      'data-slot': 'button-group-text',
      className: text({className}),
      ...props,
    })
  }

  return <div data-slot="button-group-text" className={text({className})} {...props} />
}

export {ButtonGroup, ButtonGroupText, buttonGroup}
