import {createFileRoute} from '@tanstack/react-router'

import {DeveloperPage} from '#/components/features/developer/developer-page'

export const Route = createFileRoute('/$workspace/projects/$project/developer')({
  component: DeveloperPage,
})
