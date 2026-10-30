import {ArrowRight01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {type ReactNode} from 'react'
import {
  Button,
  Collection,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent as AriaTreeItemContent,
  type TreeItemProps as AriaTreeItemProps,
  type TreeProps,
} from 'react-aria-components'
import {tv} from 'tailwind-variants'

import {cn} from '#/lib/utils'

const treeItem = tv({
  slots: {
    content: [
      'flex min-h-7 items-center gap-2 rounded-md px-2 py-1',
      'text-xs/relaxed outline-hidden select-none',
      'data-hovered:bg-accent data-hovered:text-accent-foreground',
      'data-selected:bg-accent data-selected:text-accent-foreground',
      'data-disabled:pointer-events-none data-disabled:opacity-50',
      'data-focus-visible:ring-2 data-focus-visible:ring-ring/30',
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
    ],
    chevron: [
      'size-3.5 text-muted-foreground transition-transform duration-150',
      'group-data-expanded/tree-item:rotate-90',
    ],
  },
})

export function Tree<T extends object>({className, ...props}: TreeProps<T>) {
  return (
    <AriaTree
      data-slot="tree"
      className={cn(
        'bg-popover text-popover-foreground ring-foreground/10 max-w-full overflow-auto rounded-lg border ring-1',
        className
      )}
      {...props}
    />
  )
}

function ExpandButton({children, isDisabled}: {children?: ReactNode; isDisabled?: boolean}) {
  return (
    <Button
      slot="chevron"
      className={cn(
        '-mr-1 flex size-5 shrink-0 items-center justify-center rounded border-0 bg-transparent p-0',
        isDisabled && 'opacity-50'
      )}
    >
      {children}
    </Button>
  )
}

export interface TreeItemProps extends Partial<AriaTreeItemProps> {
  title: ReactNode
}

export function TreeItem({title, ...props}: TreeItemProps) {
  const textValue = props.textValue ?? (typeof title === 'string' ? title : '')

  return (
    <AriaTreeItem
      data-slot="tree-item"
      textValue={textValue}
      className="group/tree-item block rounded-md outline-none"
      {...props}
    >
      <AriaTreeItemContent>
        {({hasChildItems, isDisabled}) => {
          const {content, chevron} = treeItem()
          return (
            <div data-slot="tree-item-content" className={content()}>
              <div
                data-slot="tree-item-indent"
                className="shrink-0"
                style={{
                  width: `calc(var(--tree-item-level, 0) * 1.25rem)`,
                }}
              />
              <span className="flex min-w-0 flex-1 items-center gap-2 truncate">{title}</span>
              {hasChildItems ? (
                <ExpandButton isDisabled={isDisabled}>
                  <HugeiconsIcon
                    data-slot="tree-item-chevron"
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                    className={chevron()}
                  />
                </ExpandButton>
              ) : (
                <div className="size-5 shrink-0" />
              )}
            </div>
          )
        }}
      </AriaTreeItemContent>
      <Collection>{props.children}</Collection>
    </AriaTreeItem>
  )
}
