import type {ReactElement, ReactNode} from 'react'

import {Tooltip, TooltipContent, TooltipTrigger} from '#/components/ui/tooltip'

/** Shows `label` in a tooltip when hovering `children` (a single element). */
export function Hint({label, children}: {label: ReactNode; children: ReactElement}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
