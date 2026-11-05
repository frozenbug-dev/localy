import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'

import {useCurrentProject} from '../projects/current-project'
import {ApiKeysSettings} from './api-keys-settings'
import {SdkSetupGuide} from './sdk-setup-guide'

export function DeveloperPage() {
  const {project} = useCurrentProject()

  // `relative` keeps absolutely positioned descendants (e.g. `sr-only` labels) inside this scroller
  // instead of stretching the document and adding a second scrollbar.
  return (
    <div className="relative min-h-0 flex-1 overflow-auto px-4 pb-16">
      <SettingsPage>
        <SettingsHeader title="Developer" description={`Connect your app to ${project.name}.`} />
        <ApiKeysSettings />
        <SdkSetupGuide />
      </SettingsPage>
    </div>
  )
}
