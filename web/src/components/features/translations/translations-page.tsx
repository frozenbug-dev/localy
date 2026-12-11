import {keyDialog} from './key-dialog'
import {shortcutsDialog} from './shortcuts-dialog'
import {TranslationsGrid} from './translations-grid'
import {TranslationsToolbar} from './translations-toolbar'

export function TranslationsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TranslationsToolbar />
      <TranslationsGrid />

      <keyDialog.Viewport />
      <shortcutsDialog.Viewport />
    </div>
  )
}
