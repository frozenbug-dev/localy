import {formatForDisplay, type DisplayHotkey} from '@tanstack/react-hotkeys'

import {Dialog, DialogDescription, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {Kbd} from '#/components/ui/kbd'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'

import {useCurrentProject} from '../projects/current-project'
import {translationHotkeys} from './translation-hotkeys'

interface Shortcut {
  /** Each is shown as its own key, e.g. the four arrows. */
  hotkeys: DisplayHotkey[]
  description: string
}

interface ShortcutGroup {
  title: string
  shortcuts: Shortcut[]
}

function ShortcutsDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {can} = useCurrentProject()

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <DialogDescription>Work through translations without leaving the keyboard.</DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-5">
        {shortcutGroups(can('maintainer')).map(group => (
          <ShortcutList key={group.title} group={group} />
        ))}
      </div>
    </Dialog>
  )
}

/** Key shortcuts only work for maintainers, the only ones who can create or edit keys. */
function shortcutGroups(canManageKeys: boolean): ShortcutGroup[] {
  return [
    {
      title: 'Table',
      shortcuts: [
        {hotkeys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], description: 'Move between cells'},
        {hotkeys: ['Enter'], description: 'Edit the translation'},
        {hotkeys: ['Mod+Enter'], description: 'Save and stop editing'},
        {hotkeys: ['Escape'], description: 'Discard changes and stop editing'},
        ...(canManageKeys
          ? [{hotkeys: [translationHotkeys.editKey], description: 'Edit the key on the current row'}]
          : []),
      ],
    },
    {
      title: 'Page',
      shortcuts: [
        {hotkeys: [translationHotkeys.focusSearch], description: 'Search keys'},
        ...(canManageKeys ? [{hotkeys: [translationHotkeys.createKey], description: 'New key'}] : []),
      ],
    },
  ]
}

function ShortcutList({group}: {group: ShortcutGroup}) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="text-muted-foreground text-xs font-medium">{group.title}</h3>
      <dl className="flex flex-col">
        {group.shortcuts.map(shortcut => (
          <div key={shortcut.description} className="flex items-center justify-between gap-4 py-1.5 text-sm">
            <dt>{shortcut.description}</dt>
            <dd className="text-muted-foreground flex gap-1">
              {shortcut.hotkeys.map(hotkey => (
                <Kbd key={formatForDisplay(hotkey)} hotkey={hotkey} className="h-5 min-w-5 text-xs" />
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export const shortcutsDialog = createOverlay(ShortcutsDialog)
