import {createContext, useContext} from 'react'

import type {ResourceSelection} from './use-resource-selection'

export interface ResourceListContextValue {
  selection: ResourceSelection
  activate: ((id: string) => void) | undefined
}

export const ResourceListContext = createContext<ResourceListContextValue | null>(null)

/** For components that may also render outside a list (e.g. static rows). */
export function useOptionalResourceList() {
  return useContext(ResourceListContext)
}

export function useResourceList() {
  const context = useContext(ResourceListContext)
  if (!context) throw new Error('ResourceItem must be rendered inside a ResourceList')
  return context
}
