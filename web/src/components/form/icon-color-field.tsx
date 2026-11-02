import {IconColorPicker, type IconColorValue} from '#/components/blocks/appearance/icon-color-picker'
import type {IconOption} from '#/components/blocks/appearance/namespace-icons'

import {useFieldContext} from './form-context'

interface IconColorFieldProps<TIcon extends string> {
  label: string
  icons: Record<TIcon, IconOption>
}

/** The icon and color picker bound to a `{icon, color}` form value; it sits next to other fields, so it has no label row. */
export function IconColorField<TIcon extends string>({label, icons}: IconColorFieldProps<TIcon>) {
  const field = useFieldContext<IconColorValue<TIcon>>()

  return (
    <IconColorPicker
      aria-label={label}
      icons={icons}
      value={field.state.value}
      onChange={value => {
        field.handleChange(value)
        field.handleBlur()
      }}
    />
  )
}
