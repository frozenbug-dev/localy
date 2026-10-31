import * as React from 'react'
import {Menu as MenuPrimitive, Popover as PopoverPrimitive} from 'react-aria-components'

import {dropdownMenuStyles} from './dropdown-menu'

type TriggerElement = React.ReactElement<{
  onContextMenu?: (event: React.MouseEvent<HTMLElement>) => void
  onKeyDown?: (event: React.KeyboardEvent<HTMLElement>) => void
}>

interface ContextMenuProps {
  /** The area that opens the menu on right-click; it must accept `onContextMenu` and `onKeyDown`. */
  children: TriggerElement
  /** Menu items (`DropdownMenuItem`, `DropdownMenuSub`, …). */
  content: React.ReactNode
  onOpenChange?: (isOpen: boolean) => void
  /** Return `false` to let the browser handle the event instead (e.g. a right-click on empty space). */
  onBeforeOpen?: (target: Element) => boolean
  /** Element to open the menu at from the keyboard (Context Menu key or Shift+F10); defaults to the focused element. */
  getKeyboardTarget?: () => Element | null
}

/**
 * Right-click menu. react-aria has no context menu, so this anchors its Popover to a zero-size
 * element placed at the pointer and reuses the dropdown menu's items and styles.
 */
export function ContextMenu({children, content, onOpenChange, onBeforeOpen, getKeyboardTarget}: ContextMenuProps) {
  const anchorRef = React.useRef<HTMLSpanElement>(null)
  const [position, setPosition] = React.useState<{x: number; y: number} | null>(null)
  const {popover, menu} = dropdownMenuStyles()

  function open(target: Element, point: {x: number; y: number}) {
    if (onBeforeOpen?.(target) === false) return false
    setPosition(point)
    onOpenChange?.(true)
    return true
  }

  function close() {
    setPosition(null)
    onOpenChange?.(false)
  }

  const trigger = React.cloneElement(children, {
    onContextMenu(event: React.MouseEvent<HTMLElement>) {
      children.props.onContextMenu?.(event)
      if (event.defaultPrevented) return
      if (open(event.target as Element, {x: event.clientX, y: event.clientY})) event.preventDefault()
    },
    onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
      children.props.onKeyDown?.(event)
      const isMenuKey = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')
      if (!isMenuKey || event.defaultPrevented) return

      const target = getKeyboardTarget?.() ?? document.activeElement
      if (!target) return
      const rect = target.getBoundingClientRect()
      if (open(target, {x: rect.left + 16, y: rect.bottom})) event.preventDefault()
    },
  })

  return (
    <>
      {trigger}
      <span
        ref={anchorRef}
        aria-hidden
        style={{position: 'fixed', left: position?.x ?? 0, top: position?.y ?? 0, width: 0, height: 0}}
      />
      <PopoverPrimitive
        triggerRef={anchorRef}
        isOpen={position !== null}
        onOpenChange={isOpen => !isOpen && close()}
        placement="bottom start"
        offset={2}
        className={popover({className: 'w-auto min-w-44'})}
      >
        <MenuPrimitive
          data-slot="context-menu-content"
          aria-label="Actions"
          autoFocus="first"
          onClose={close}
          className={menu()}
        >
          {content}
        </MenuPrimitive>
      </PopoverPrimitive>
    </>
  )
}
