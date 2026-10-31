import {
  Button as ButtonPrimitive,
  composeRenderProps,
  Disclosure,
  DisclosurePanel,
  type ButtonProps,
  type DisclosurePanelProps,
  type DisclosureProps,
} from 'react-aria-components'
import {cn} from 'tailwind-variants'

interface CollapsibleProps extends Omit<DisclosureProps, 'isExpanded' | 'defaultExpanded' | 'onExpandedChange'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** react-aria Disclosure with open/defaultOpen/onOpenChange names. */
function Collapsible({open, defaultOpen, onOpenChange, ...props}: CollapsibleProps) {
  return (
    <Disclosure
      data-slot="collapsible"
      isExpanded={open}
      defaultExpanded={defaultOpen}
      onExpandedChange={onOpenChange}
      {...props}
    />
  )
}

/** Toggles the collapsible; use `render` to render it as another button (e.g. a sidebar item). */
function CollapsibleTrigger(props: ButtonProps) {
  return <ButtonPrimitive slot="trigger" data-slot="collapsible-trigger" {...props} />
}

/** Animates its height with react-aria's `--disclosure-panel-height` variable. */
function CollapsibleContent({className, ...props}: DisclosurePanelProps) {
  return (
    <DisclosurePanel
      data-slot="collapsible-content"
      className={composeRenderProps(
        className,
        className =>
          cn(
            'h-(--disclosure-panel-height) overflow-clip transition-[height] duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none',
            className
          ) ?? ''
      )}
      {...props}
    />
  )
}

export {Collapsible, CollapsibleTrigger, CollapsibleContent}
