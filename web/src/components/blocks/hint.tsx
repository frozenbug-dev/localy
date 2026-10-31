import {cloneElement, type ReactElement, type ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {Tooltip, TooltipContent, TooltipTrigger} from '#/components/ui/tooltip'

type HintTarget = ReactElement<{tabIndex?: number; className?: string; role?: string}>

/**
 * Shows `label` in a tooltip on hover and on keyboard focus. Non-interactive children (dates,
 * avatars, …) are made focusable so keyboard users can reach the hint too.
 */
export function Hint({label, children}: {label: ReactNode; children: HintTarget}) {
  const target = cloneElement(children, {
    tabIndex: children.props.tabIndex ?? 0,
    // react-aria requires focusable tooltip triggers to have an interactive role.
    role: children.props.role ?? 'button',
    className: cn(children.props.className, 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50'),
  })

  return (
    <Tooltip>
      <TooltipTrigger>{target}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
