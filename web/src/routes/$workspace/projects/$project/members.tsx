import {createFileRoute} from '@tanstack/react-router'

import {ProjectMembersList} from '#/components/features/project-members/project-members-list'

export const Route = createFileRoute('/$workspace/projects/$project/members')({
  component: ProjectMembersList,
})
