/** A grid cell that hosts an editor: no padding of its own, inner shadow while focused. */
export const editingCellClassName = 'bg-background flex flex-col focus-within:shadow-[inset_0_1px_6px_rgb(0_0_0/0.15)]'

/**
 * An editor floating over its cell: anchored to the cell's top edge, at least as tall as the cell, and
 * growing downward without changing the row height. Sits above rows and the sticky key column (z-10)
 * but below the sticky header and quick-add row (z-20). The border is an outline because the drop
 * shadow is animated inline and would overwrite a `ring` (also a box-shadow).
 */
export const floatingEditorClassName =
  'bg-popover outline-border-strong absolute inset-x-0 top-0 z-[15] flex min-h-full flex-col overflow-hidden outline'

/** Inputs that fill an editing cell, matching the padding and line height of displayed cell text. */
export const cellInputClassName =
  'min-h-9 w-full flex-1 resize-none rounded-none border-0 bg-transparent px-3 py-2 text-sm/5 md:text-sm/5 hover:border-0 focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent'
