import {createFileRoute} from '@tanstack/react-router'

import {SessionsList} from '#/components/features/security/sessions-list'
import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'

export const Route = createFileRoute('/$workspace/settings/security')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SettingsPage>
      <SettingsHeader title="Security" description="See where your account is signed in." />
      <SessionsList />
    </SettingsPage>
  )
}
