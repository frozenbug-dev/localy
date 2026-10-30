import {ComputerIcon, Moon02Icon, PaintBoardIcon, Sun03Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useTheme} from 'next-themes'

import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '#/components/ui/dropdown-menu.tsx'

const themeOptions = [
  {value: 'light', label: 'Light', icon: Sun03Icon},
  {value: 'dark', label: 'Dark', icon: Moon02Icon},
  {value: 'system', label: 'System', icon: ComputerIcon},
] as const

/** Light / Dark / System submenu; next-themes persists the choice in localStorage. */
export function ThemeMenu() {
  const {theme = 'system', setTheme} = useTheme()
  const currentOption = themeOptions.find(option => option.value === theme) ?? themeOptions[2]

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <HugeiconsIcon icon={PaintBoardIcon} strokeWidth={2} className="size-4" />
        Theme
        <span className="text-muted-foreground ml-auto">{currentOption.label}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-40">
        <DropdownMenuRadioGroup value={theme} onValueChange={value => setTheme(String(value))}>
          {themeOptions.map(option => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              <HugeiconsIcon icon={option.icon} strokeWidth={2} className="size-4" />
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
