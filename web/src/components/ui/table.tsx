import type {ComponentPropsWithRef} from 'react'
import {tv} from 'tailwind-variants'

const tableStyles = tv({
  slots: {
    container: 'relative w-full',
    root: 'w-full text-xs',
    header: '[&_[role=row]]:border-b',
    body: '[&_[role=row]:last-child]:border-0',
    footer: 'bg-muted/50 border-t font-medium [&>[role=row]:last-child]:border-b-0',
    row: [
      'flex items-center hover:bg-muted/50 border-b transition-colors',
      'data-[state=selected]:bg-muted',
      'has-aria-expanded:bg-muted/50',
    ],
    head: [
      'text-foreground h-10 px-2 text-left font-medium whitespace-nowrap',
      'flex-1 min-w-0 flex items-center',
      '[&:has([role=checkbox])]:pr-0',
    ],
    cell: 'px-2 whitespace-nowrap flex-1 min-w-0 flex items-center has-[[role=checkbox]]:pr-0',
    caption: 'text-muted-foreground mb-2 text-xs',
  },
})

function Table({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {container, root} = tableStyles()
  return (
    <div data-slot="table-container" className={container()}>
      <div data-slot="table" role="table" className={root({className})} {...(props as any)} />
    </div>
  )
}

function TableHeader({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {header} = tableStyles()
  return <div data-slot="table-header" role="rowgroup" className={header({className})} {...(props as any)} />
}

function TableBody({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {body} = tableStyles()
  return <div data-slot="table-body" role="rowgroup" className={body({className})} {...(props as any)} />
}

function TableFooter({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {footer} = tableStyles()
  return <div data-slot="table-footer" role="rowgroup" className={footer({className})} {...(props as any)} />
}

function TableRow({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {row} = tableStyles()
  return <div data-slot="table-row" role="row" className={row({className})} {...(props as any)} />
}

function TableHead({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {head} = tableStyles()
  return <div data-slot="table-head" role="columnheader" className={head({className})} {...(props as any)} />
}

function TableCell({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {cell} = tableStyles()
  return <div data-slot="table-cell" role="cell" className={cell({className})} {...(props as any)} />
}

function TableCaption({className, ...props}: ComponentPropsWithRef<'div'>) {
  const {caption} = tableStyles()
  return <div data-slot="table-caption" className={caption({className})} {...(props as any)} />
}

Table.variants = tableStyles

export {Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption}
