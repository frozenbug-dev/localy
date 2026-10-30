import {useMemo, useState} from 'react'

export interface ResourceSelection {
  selectedIds: ReadonlySet<string>
  highlightedId: string | null
  isSelected: (id: string) => boolean
  toggle: (id: string) => void
  selectRangeTo: (id: string) => void
  selectAll: () => void
  clear: () => void
  /** Highlight from the pointer (hover/click); cleared again by `clearPointerHighlight`. */
  highlight: (id: string) => void
  clearPointerHighlight: () => void
  moveHighlight: (step: 1 | -1, options?: {extendSelection?: boolean}) => void
}

/**
 * Selection, range anchor and keyboard highlight for a list of ids, in display order.
 * Ids that leave the list (deleted, filtered out) drop out of the selection automatically.
 */
export function useResourceSelection(itemIds: readonly string[]): ResourceSelection {
  const [storedSelectedIds, setStoredSelectedIds] = useState<ReadonlySet<string>>(() => new Set())
  const [anchorId, setAnchorId] = useState<string | null>(null)
  const [storedHighlightedId, setHighlightedId] = useState<string | null>(null)
  const [isPointerHighlight, setIsPointerHighlight] = useState(false)

  const selectedIds = useMemo(
    () => new Set(itemIds.filter(id => storedSelectedIds.has(id))),
    [itemIds, storedSelectedIds]
  )
  const highlightedId = storedHighlightedId && itemIds.includes(storedHighlightedId) ? storedHighlightedId : null

  function addToSelection(ids: string[]) {
    setStoredSelectedIds(previous => new Set([...previous, ...ids]))
  }

  function toggle(id: string) {
    setStoredSelectedIds(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setAnchorId(id)
    setHighlightedId(id)
  }

  function selectRangeTo(id: string) {
    if (!anchorId || !itemIds.includes(anchorId)) return toggle(id)

    addToSelection(idsBetween(itemIds, {fromId: anchorId, toId: id}))
    setHighlightedId(id)
  }

  function clear() {
    setStoredSelectedIds(new Set())
    setAnchorId(null)
  }

  function moveHighlight(step: 1 | -1, {extendSelection = false} = {}) {
    const nextId = neighbourId(itemIds, {currentId: highlightedId, step})
    if (!nextId) return

    if (extendSelection) {
      addToSelection(highlightedId ? [highlightedId, nextId] : [nextId])
      setAnchorId(previous => previous ?? highlightedId ?? nextId)
    }
    setHighlightedId(nextId)
    setIsPointerHighlight(false)
  }

  function highlight(id: string) {
    setHighlightedId(id)
    setIsPointerHighlight(true)
  }

  /** The keyboard cursor stays where it is; a hover highlight goes away with the pointer. */
  function clearPointerHighlight() {
    if (isPointerHighlight) setHighlightedId(null)
  }

  return {
    selectedIds,
    highlightedId,
    isSelected: id => selectedIds.has(id),
    toggle,
    selectRangeTo,
    selectAll: () => setStoredSelectedIds(new Set(itemIds)),
    clear,
    highlight,
    clearPointerHighlight,
    moveHighlight,
  }
}

function idsBetween(itemIds: readonly string[], {fromId, toId}: {fromId: string; toId: string}) {
  const fromIndex = itemIds.indexOf(fromId)
  const toIndex = itemIds.indexOf(toId)
  return itemIds.slice(Math.min(fromIndex, toIndex), Math.max(fromIndex, toIndex) + 1)
}

/** The next id in `step` direction, starting from the first/last item when nothing is highlighted. */
function neighbourId(itemIds: readonly string[], {currentId, step}: {currentId: string | null; step: 1 | -1}) {
  if (itemIds.length === 0) return undefined
  if (!currentId) return step === 1 ? itemIds[0] : itemIds.at(-1)

  const nextIndex = Math.min(Math.max(itemIds.indexOf(currentId) + step, 0), itemIds.length - 1)
  return itemIds[nextIndex]
}
