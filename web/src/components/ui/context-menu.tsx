import {ContextMenu as ContextMenuPrimitive} from '@base-ui/react/context-menu'
import {cn} from 'tailwind-variants'

import {dropdownMenuStyles} from './dropdown-menu'

/**
 * Right-click menu. Its parts are base-ui Menu parts, so fill `ContextMenuContent` with the
 * `DropdownMenuItem`, `DropdownMenuSeparator`, `DropdownMenuSub*` and `DropdownMenuRadio*` components.
 */
function ContextMenu({...props}: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

function ContextMenuTrigger({...props}: ContextMenuPrimitive.Trigger.Props) {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />
}

function ContextMenuContent({className, ...props}: ContextMenuPrimitive.Popup.Props) {
  const {content} = dropdownMenuStyles()
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner className="isolate z-50 outline-none">
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          className={cn(content(), 'w-auto min-w-44', className)}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

export {ContextMenu, ContextMenuTrigger, ContextMenuContent}
