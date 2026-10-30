import {createContext, useContext, useState, type PropsWithChildren} from 'react'
import {createPortal} from 'react-dom'

type SlotSetter = (element: HTMLElement | null) => void

const HeaderActionsContext = createContext<{element: HTMLElement | null; setElement: SlotSetter} | null>(null)

/** Lets pages put buttons in the workspace header (right of the breadcrumbs) via `HeaderActions`. */
export function HeaderActionsProvider({children}: PropsWithChildren) {
  const [element, setElement] = useState<HTMLElement | null>(null)
  return <HeaderActionsContext.Provider value={{element, setElement}}>{children}</HeaderActionsContext.Provider>
}

/** Where `HeaderActions` render; placed once in the workspace navbar. */
export function HeaderActionsSlot() {
  const context = useContext(HeaderActionsContext)
  return <div ref={context?.setElement} className="ml-auto flex items-center gap-1.5" />
}

/** Portals its children into the workspace header for as long as the calling page is mounted. */
export function HeaderActions({children}: PropsWithChildren) {
  const element = useContext(HeaderActionsContext)?.element
  return element ? createPortal(children, element) : null
}
