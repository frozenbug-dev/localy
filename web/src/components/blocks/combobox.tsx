import type {FuseOptionKey} from 'fuse.js'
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
