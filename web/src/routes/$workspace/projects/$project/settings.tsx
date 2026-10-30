import {createFileRoute} from '@tanstack/react-router'

import {ProjectSettings} from '#/components/features/projects/settings/project-settings'

export const Route = createFileRoute('/$workspace/projects/$project/settings')({
  component: ProjectSettings,
})
