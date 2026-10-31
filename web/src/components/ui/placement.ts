export type Side = 'top' | 'right' | 'bottom' | 'left'
export type Align = 'start' | 'center' | 'end'

/** Maps shadcn-style side/align to a react-aria placement (left/right align with top/bottom, not start/end). */
export function toPlacement(side: Side, align: Align = 'center') {
  if (align === 'center') return side
  if (side === 'left' || side === 'right') return `${side} ${align === 'start' ? 'top' : 'bottom'}` as const
  return `${side} ${align}` as const
}
