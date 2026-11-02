import {appearanceColors, type AppearanceColor} from 'server/zero/schema'

/** Full class strings (not interpolated) so Tailwind can see them. */
export const appearanceColorStyles: Record<AppearanceColor, {badge: string; swatch: string; label: string}> = {
  gray: {badge: 'bg-gray-500/15 text-gray-700 dark:text-gray-300', swatch: 'bg-gray-500', label: 'Gray'},
  red: {badge: 'bg-red-500/15 text-red-700 dark:text-red-300', swatch: 'bg-red-500', label: 'Red'},
  orange: {badge: 'bg-orange-500/15 text-orange-700 dark:text-orange-300', swatch: 'bg-orange-500', label: 'Orange'},
  amber: {badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', swatch: 'bg-amber-500', label: 'Amber'},
  green: {badge: 'bg-green-500/15 text-green-700 dark:text-green-300', swatch: 'bg-green-500', label: 'Green'},
  teal: {badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300', swatch: 'bg-teal-500', label: 'Teal'},
  blue: {badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300', swatch: 'bg-blue-500', label: 'Blue'},
  indigo: {badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300', swatch: 'bg-indigo-500', label: 'Indigo'},
  violet: {badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300', swatch: 'bg-violet-500', label: 'Violet'},
  pink: {badge: 'bg-pink-500/15 text-pink-700 dark:text-pink-300', swatch: 'bg-pink-500', label: 'Pink'},
}

export interface SwatchOption {
  value: string
  label: string
  /** Background class of the swatch, e.g. `bg-blue-500`. */
  swatchClassName: string
}

export const appearanceColorOptions: SwatchOption[] = appearanceColors.map(color => ({
  value: color,
  label: appearanceColorStyles[color].label,
  swatchClassName: appearanceColorStyles[color].swatch,
}))
