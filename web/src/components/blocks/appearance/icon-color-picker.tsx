import {useMemo, useState} from 'react'
import {
  Button as ButtonPrimitive,
  Dialog,
  ListBox,
  ListBoxItem,
  SearchField,
  useFilter,
  type Selection,
} from 'react-aria-components'
import type {AppearanceColor} from 'server/zero/schema'
import {tv} from 'tailwind-variants'

import {Input} from '#/components/ui/input'
import {Popover, PopoverTrigger} from '#/components/ui/popover'

import {appearanceColorOptions} from './appearance-colors'
import {IconTile} from './icon-tile'
import type {IconOption} from './namespace-icons'
import {SwatchGroup} from './swatch-group'

export interface IconColorValue<TIcon extends string> {
  icon: TIcon
  color: AppearanceColor
}

interface IconColorPickerProps<TIcon extends string> {
  value: IconColorValue<TIcon>
  onChange: (value: IconColorValue<TIcon>) => void
  /** The icons to choose from, keyed by the value stored for each one. */
  icons: Record<TIcon, IconOption>
  'aria-label'?: string
  size?: 'sm' | 'default'
  isDisabled?: boolean
}

const pickerStyles = tv({
  slots: {
    trigger: [
      'rounded-md outline-none transition-shadow duration-0 hover:ring-2 hover:ring-foreground/10 hover:duration-150',
      'data-focus-visible:ring-2 data-focus-visible:ring-ring/60 data-disabled:opacity-50',
    ],
    grid: 'grid max-h-56 grid-cols-8 gap-0.5 overflow-y-auto outline-none',
    gridItem: [
      'text-muted-foreground flex aspect-square cursor-default items-center justify-center rounded-md outline-none',
      'transition-colors duration-0 hover:bg-accent hover:text-foreground hover:duration-150',
      'data-focus-visible:ring-2 data-focus-visible:ring-ring/60',
      'data-selected:bg-accent',
    ],
    empty: 'text-muted-foreground col-span-8 py-6 text-center text-sm',
  },
})

/** Linear-style picker: a tile that opens a popover with a color row, a search box and a grid of icons. */
export function IconColorPicker<TIcon extends string>({
  value,
  onChange,
  icons,
  'aria-label': ariaLabel = 'Icon and color',
  size = 'default',
  isDisabled,
}: IconColorPickerProps<TIcon>) {
  const [isOpen, setOpen] = useState(false)
  const styles = pickerStyles()

  return (
    <PopoverTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <ButtonPrimitive aria-label={ariaLabel} isDisabled={isDisabled} className={styles.trigger()}>
        <IconTile icon={icons[value.icon].icon} color={value.color} size={size} />
      </ButtonPrimitive>
      <Popover placement="bottom start" className="w-80 gap-0 p-0">
        <Dialog aria-label={ariaLabel} className="flex flex-col gap-3 p-3 outline-none">
          <SwatchGroup
            label="Color"
            hideLabel
            size="sm"
            options={appearanceColorOptions}
            value={value.color}
            onChange={color => onChange({...value, color: color as AppearanceColor})}
            className="px-1 pt-1"
          />
          <IconGrid
            icons={icons}
            value={value}
            onSelect={icon => {
              onChange({...value, icon})
              setOpen(false)
            }}
          />
        </Dialog>
      </Popover>
    </PopoverTrigger>
  )
}

interface IconGridProps<TIcon extends string> {
  icons: Record<TIcon, IconOption>
  value: IconColorValue<TIcon>
  onSelect: (icon: TIcon) => void
}

function IconGrid<TIcon extends string>({icons, value, onSelect}: IconGridProps<TIcon>) {
  const [query, setQuery] = useState('')
  const visibleIcons = useFilteredIcons(icons, query)
  const styles = pickerStyles()

  return (
    <>
      <SearchField aria-label="Search icons" value={query} onChange={setQuery} autoFocus>
        <Input size="sm" placeholder="Search icons…" />
      </SearchField>
      <ListBox
        aria-label="Icons"
        layout="grid"
        items={visibleIcons}
        selectionMode="single"
        selectedKeys={[value.icon]}
        onSelectionChange={selection => onSelect(pickedIcon(selection, value.icon))}
        renderEmptyState={() => <p className={styles.empty()}>No icons found</p>}
        className={styles.grid()}
      >
        {item => (
          <ListBoxItem id={item.id} textValue={item.label} className={styles.gridItem()}>
            <IconTile icon={item.icon} color={value.color} size="sm" className="bg-transparent" />
          </ListBoxItem>
        )}
      </ListBox>
    </>
  )
}

function useFilteredIcons<TIcon extends string>(icons: Record<TIcon, IconOption>, query: string) {
  const {contains} = useFilter({sensitivity: 'base'})

  return useMemo(() => {
    const allIcons = (Object.entries(icons) as [TIcon, IconOption][]).map(([id, option]) => ({id, ...option}))
    const trimmedQuery = query.trim()
    if (!trimmedQuery) return allIcons

    return allIcons.filter(option =>
      [option.label, option.id, ...option.keywords].some(word => contains(word, trimmedQuery))
    )
  }, [icons, query, contains])
}

/** Clicking the already selected icon empties the selection; treat that as picking it again. */
function pickedIcon<TIcon extends string>(selection: Selection, currentIcon: TIcon): TIcon {
  if (selection === 'all') return currentIcon
  const [picked] = selection
  return (picked as TIcon | undefined) ?? currentIcon
}
