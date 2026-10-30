import {createFileRoute} from '@tanstack/react-router'

import {ProjectsOverview} from '#/components/features/projects/projects-overview'

export const Route = createFileRoute('/$workspace/')({
  component: ProjectsOverview,
})
