import type {FuseOptionKey} from 'fuse.js'
import {ChevronDown} from 'lucide-react'
import {useState, type ReactNode} from 'react'

import {useFuseSearch} from '#/hooks/use-fuse-search'

import {Button} from '../ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxPopupInput,
  ComboboxSeparator,
  ComboboxTrigger,
} from '../ui/combobox'

interface Props<T extends object> {
  defaultValue?: T
  value: T | null
  onChange: (value: T | null) => void

  options: T[]
  label: (ctx: {option: T | null}) => ReactNode
  searchBy: FuseOptionKey<T> | FuseOptionKey<T>[]
  idKey: keyof T
}
export function PillCombobox<T extends object>(props: Props<T>) {
  const [search, setSearch] = useState('')

  const results = useFuseSearch({
    items: props.options,
    keys: Array.isArray(props.searchBy) ? props.searchBy : [props.searchBy],
    query: search,
  })

  const items = results.length > 0 ? results.map(result => result.item) : props.options

  return (
    <Combobox value={props.value} defaultValue={props.defaultValue} onValueChange={value => props.onChange(value)}>
      <ComboboxTrigger render={<Button rounded variant="ghost" size="sm" />}>
        {props.label({option: props.value})}
      </ComboboxTrigger>

      <ComboboxContent className="min-w-40">
        <ComboboxPopupInput
          placeholder="Search..."
          value={search}
          onChange={e => setSearch((e.target as HTMLInputElement).value)}
        />

        <ComboboxSeparator />

        <ComboboxList>
          {items.length > 0 ? (
            items.map(option => {
              return (
                <ComboboxItem key={option[props.idKey] as string | number} value={option}>
                  <props.label option={option} />
                </ComboboxItem>
              )
            })
          ) : (
            <ComboboxEmpty>No matches</ComboboxEmpty>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

interface MultiProps<T extends object> {
  value: T[]
  onChange: (value: T[]) => void

  options: T[]
  label: (ctx: {option: T}) => ReactNode
  searchBy: FuseOptionKey<T> | FuseOptionKey<T>[]
  idKey: keyof T
  placeholder?: string
}
export function MultiPillCombobox<T extends object>(props: MultiProps<T>) {
  const [search, setSearch] = useState('')

  const results = useFuseSearch({
    items: props.options,
    keys: Array.isArray(props.searchBy) ? props.searchBy : [props.searchBy],
    query: search,
  })

  const items = results.length > 0 ? results.map(result => result.item) : props.options

  const selectedIds = new Set(props.value.map(v => v[props.idKey] as string | number))
  const selectedItems = items.filter(item => selectedIds.has(item[props.idKey] as string | number))
  const unselectedItems = items.filter(item => !selectedIds.has(item[props.idKey] as string | number))

  return (
    <Combobox multiple value={props.value} onValueChange={value => props.onChange(value as T[])}>
      <ComboboxTrigger
        render={
          <button
            type="button"
            className="hover:bg-muted focus-visible:ring-ring/30 flex h-7 flex-wrap items-center gap-x-1 rounded-md px-1.5 text-sm transition-colors outline-none focus-visible:ring-2"
          />
        }
      >
        {props.value.length === 0 && <span className="text-muted-foreground">{props.placeholder ?? 'Select…'}</span>}
        {props.value.map(item => (
          <span key={item[props.idKey] as string | number} className="bg-muted rounded-full px-2 py-0.5">
            {props.label({option: item})}
          </span>
        ))}
        <ChevronDown className="text-muted-foreground size-4" />
      </ComboboxTrigger>

      <ComboboxContent className="min-w-40">
        <ComboboxPopupInput
          placeholder="Search..."
          value={search}
          onChange={e => setSearch((e.target as HTMLInputElement).value)}
        />

        <ComboboxSeparator />

        <ComboboxList>
          {selectedItems.length > 0 && (
            <>
              {selectedItems.map(option => (
                <ComboboxItem key={option[props.idKey] as string | number} value={option}>
                  {props.label({option})}
                </ComboboxItem>
              ))}
              {unselectedItems.length > 0 && <ComboboxSeparator />}
            </>
          )}
          {unselectedItems.length > 0 &&
            unselectedItems.map(option => (
              <ComboboxItem key={option[props.idKey] as string | number} value={option}>
                {props.label({option})}
              </ComboboxItem>
            ))}
          {items.length === 0 && <ComboboxEmpty>No matches</ComboboxEmpty>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
