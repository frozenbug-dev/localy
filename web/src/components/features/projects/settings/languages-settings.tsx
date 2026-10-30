import {SettingsCard} from '#/components/layout/settings-card'

import {LanguagesManager} from '../languages-manager'

export function LanguagesSettings() {
  return (
    <SettingsCard
      title="Languages"
      description="Translations are written from the base language into the others. Removing a language deletes its translations."
    >
      <LanguagesManager />
    </SettingsCard>
  )
}
