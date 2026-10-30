import type {RowKey} from '@rocicorp/zero-virtual/react'
import type {KeyboardEvent, RefObject} from 'react'

interface GridKeyboardNavigationOptions {
  rowKeys: RowKey[]
  columnCount: number
  scrollToItem: (key: RowKey) => void
  containerRef: RefObject<HTMLElement | null>
}

/** Arrow-key navigation between grid cells. Cells opt in with `gridCellAttributes`. */
export function useGridKeyboardNavigation({
  rowKeys,
  columnCount,
  scrollToItem,
  containerRef,
}: GridKeyboardNavigationOptions) {
  function focusCell(rowKey: RowKey, column: number) {
    scrollToItem(rowKey)
    requestAnimationFrame(() => {
      containerRef.current?.querySelector<HTMLElement>(cellSelector(rowKey, column))?.focus()
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const cell = event.target as HTMLElement
    if (!cell.matches('[data-grid-cell]')) return

    const rowIndex = rowKeys.findIndex(key => String(key) === cell.dataset.rowKey)
    const column = Number(cell.dataset.column)
    const target = targetCell(event.key, {rowIndex, column})
    if (!target) return

    event.preventDefault()
    const targetRowKey = rowKeys[target.rowIndex]
    if (targetRowKey !== undefined) focusCell(targetRowKey, target.column)
  }

  function targetCell(key: string, {rowIndex, column}: {rowIndex: number; column: number}) {
    switch (key) {
      case 'ArrowDown':
        return {rowIndex: Math.min(rowIndex + 1, rowKeys.length - 1), column}
      case 'ArrowUp':
        return {rowIndex: Math.max(rowIndex - 1, 0), column}
      case 'ArrowRight':
        return {rowIndex, column: Math.min(column + 1, columnCount - 1)}
      case 'ArrowLeft':
        return {rowIndex, column: Math.max(column - 1, 0)}
      default:
        return null
    }
  }

  return {onKeyDown}
}

export function gridCellAttributes(rowKey: RowKey, column: number) {
  return {'data-grid-cell': '', 'data-row-key': String(rowKey), 'data-column': column, tabIndex: 0, role: 'gridcell'}
}

function cellSelector(rowKey: RowKey, column: number) {
  return `[data-grid-cell][data-row-key="${CSS.escape(String(rowKey))}"][data-column="${column}"]`
}
