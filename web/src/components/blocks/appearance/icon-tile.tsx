import {HugeiconsIcon, type IconSvgElement} from '@hugeicons/react'
import type {AppearanceColor} from 'server/zero/schema'
import {tv, type VariantProps} from 'tailwind-variants'

import {appearanceColorStyles} from './appearance-colors'

const iconTile = tv({
  slots: {
    tile: 'flex shrink-0 items-center justify-center',
    glyph: '',
  },
  variants: {
    size: {
      xs: {tile: 'size-4 rounded-[4px]', glyph: 'size-3'},
      sm: {tile: 'size-6 rounded-[5px]', glyph: 'size-3.5'},
      default: {tile: 'size-8 rounded-md', glyph: 'size-4'},
    },
  },
  defaultVariants: {size: 'default'},
})

interface IconTileProps extends VariantProps<typeof iconTile> {
  icon: IconSvgElement
  color: AppearanceColor
  className?: string
}

/** An icon on a tinted, rounded square, e.g. a namespace's chosen icon and color. */
export function IconTile({icon, color, size, className}: IconTileProps) {
  const styles = iconTile({size})
  return (
    <span aria-hidden className={styles.tile({className: [appearanceColorStyles[color].badge, className]})}>
      <HugeiconsIcon icon={icon} strokeWidth={2} className={styles.glyph()} />
    </span>
  )
}

IconTile.variants = iconTile
