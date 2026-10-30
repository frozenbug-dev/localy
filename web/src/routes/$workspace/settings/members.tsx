import {createFileRoute} from '@tanstack/react-router'

import {MembersList} from '#/components/features/members/members-list'
import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'

export const Route = createFileRoute('/$workspace/settings/members')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <SettingsPage>
      <SettingsHeader title="Members" description="People in your organization with access to this workspace." />
      <MembersList />
    </SettingsPage>
  )
}
