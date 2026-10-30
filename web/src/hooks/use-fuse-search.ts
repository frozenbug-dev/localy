import type {FuseOptionKey} from 'fuse.js'
import Fuse from 'fuse.js'
import {useMemo} from 'react'

export function useFuseSearch<T>({items, keys, query}: {items: T[]; keys: FuseOptionKey<T>[]; query: string}) {
  const fuse = useMemo(() => new Fuse(items, {keys, threshold: 0.4}), [items, keys])
  return query ? fuse.search(query) : []
}
