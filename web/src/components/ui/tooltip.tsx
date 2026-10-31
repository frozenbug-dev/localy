import type {DOMAttributes, ReactElement, ReactNode} from 'react'
import {
  composeRenderProps,
  Focusable,
  OverlayArrow,
  Tooltip as TooltipPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
  type TooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components'
import {tv} from 'tailwind-variants'

import {toPlacement, type Align, type Side} from './placement'

const tooltip = tv({
  slots: {
    content: [
      'z-50 inline-flex w-fit max-w-xs items-center gap-1.5',
      'rounded-md bg-foreground px-3 py-1.5 text-xs text-background',
      'has-data-[slot=kbd]:pr-1.5',
      'data-[placement=bottom]:slide-in-from-top-2',
      'data-[placement=left]:slide-in-from-right-2',
      'data-[placement=right]:slide-in-from-left-2',
      'data-[placement=top]:slide-in-from-bottom-2',
      'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
      'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
    ],
    arrow: [
      'fill-foreground block',
      '[[data-placement=bottom]>&]:rotate-180',
      '[[data-placement=left]>&]:-rotate-90',
      '[[data-placement=right]>&]:rotate-90',
    ],
  },
})

/** Wraps a trigger and its content. Opens on hover and on keyboard focus. */
function Tooltip({delay = 300, closeDelay = 0, ...props}: TooltipTriggerComponentProps) {
  return <TooltipTriggerPrimitive delay={delay} closeDelay={closeDelay} {...props} />
}

/** The element the tooltip describes. It must be focusable (buttons, links, or anything with `tabIndex`). */
function TooltipTrigger({children}: {children: ReactElement}) {
  // Focusable is typed for intrinsic elements, but works with any element that forwards props and ref.
  return <Focusable>{children as ReactElement<DOMAttributes<HTMLElement>, string>}</Focusable>
}

interface TooltipContentProps extends Omit<TooltipProps, 'placement' | 'offset' | 'children'> {
  side?: Side
  align?: Align
  sideOffset?: number
  children?: ReactNode
}

function TooltipContent({
  className,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  children,
  ...props
}: TooltipContentProps) {
  const {content, arrow} = tooltip()
  return (
    <TooltipPrimitive
      data-slot="tooltip-content"
      placement={toPlacement(side, align)}
      offset={sideOffset}
      className={composeRenderProps(className, className => content({className}))}
      {...props}
    >
      <OverlayArrow>
        <svg width={8} height={8} viewBox="0 0 8 8" className={arrow()}>
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </TooltipPrimitive>
  )
}

export {Tooltip, TooltipTrigger, TooltipContent}
