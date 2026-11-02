import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'

import {useCurrentProject} from '../current-project'
import {AppearanceSettings} from './appearance-settings'
import {DangerZoneSettings} from './danger-zone-settings'
import {GeneralSettings} from './general-settings'
import {ImportSettings} from './import-settings'
import {LanguagesSettings} from './languages-settings'
import {PublishingSettings} from './publishing-settings'

export function ProjectSettings() {
  const {project, can} = useCurrentProject()

  // `relative` keeps absolutely positioned descendants (e.g. `sr-only` labels) inside this scroller
  // instead of stretching the document and adding a second scrollbar.
  return (
    <div className="relative min-h-0 flex-1 overflow-auto px-4 pb-16">
      <SettingsPage>
        <SettingsHeader
          title="Project settings"
          description={`Manage how ${project.name} looks and what it contains.`}
        />
        {can('maintainer') ? (
          <>
            <GeneralSettings />
            <AppearanceSettings />
            <LanguagesSettings />
            <ImportSettings />
            <PublishingSettings />
            <DangerZoneSettings />
          </>
        ) : (
          <p className="text-muted-foreground text-sm">Only project maintainers can change these settings.</p>
        )}
      </SettingsPage>
    </div>
  )
}
