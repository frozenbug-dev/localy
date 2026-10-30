import {useHotkeys, type UseHotkeyDefinition} from '@tanstack/react-hotkeys'
import type {RefObject} from 'react'

import type {ResourceSelection} from './use-resource-selection'

interface ResourceListHotkeysOptions {
  selection: ResourceSelection
  activateHighlighted: (() => void) | undefined
  /** The list element (an ARIA listbox). */
  listRef: RefObject<HTMLElement | null>
  /** Off while the list's context menu is open, so its keys go to the menu. */
  enabled: boolean
}

/**
 * Mod+A select all · Esc clear · ↑/↓ highlight · Shift+↑/↓ extend selection · X/Space toggle · Enter open.
 * Registered twice: page-wide, and on the list itself. TanStack skips navigation keys while focus is
 * inside an ARIA widget such as our listbox unless the hotkey targets that widget, so exactly one of
 * the two fires. Text inputs are still skipped, and dialogs suspend both with an exclusive scope.
 */
export function useResourceListHotkeys({selection, activateHighlighted, listRef, enabled}: ResourceListHotkeysOptions) {
  const highlightedId = selection.highlightedId
  const toggleHighlighted = () => highlightedId && selection.toggle(highlightedId)

  const hotkeys: UseHotkeyDefinition[] = [
    {hotkey: 'Mod+A', callback: selection.selectAll, options: {ignoreInputs: true}},
    {hotkey: 'Escape', callback: selection.clear, options: {enabled: selection.selectedIds.size > 0}},
    {hotkey: 'ArrowDown', callback: () => selection.moveHighlight(1)},
    {hotkey: 'ArrowUp', callback: () => selection.moveHighlight(-1)},
    {hotkey: 'Shift+ArrowDown', callback: () => selection.moveHighlight(1, {extendSelection: true})},
    {hotkey: 'Shift+ArrowUp', callback: () => selection.moveHighlight(-1, {extendSelection: true})},
    {hotkey: 'X', callback: toggleHighlighted, options: {enabled: Boolean(highlightedId)}},
    {hotkey: 'Space', callback: toggleHighlighted, options: {enabled: Boolean(highlightedId)}},
    {
      hotkey: 'Enter',
      callback: () => activateHighlighted?.(),
      options: {enabled: Boolean(highlightedId && activateHighlighted)},
    },
  ]

  useHotkeys(hotkeys, {enabled})
  useHotkeys(hotkeys, {enabled, target: listRef})
}
