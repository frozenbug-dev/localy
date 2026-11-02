import {createFileRoute, Outlet} from '@tanstack/react-router'

import {LoadCurrentProject} from '#/components/features/projects/load-current-project'

export const Route = createFileRoute('/$workspace/projects/$project')({
  component: RouteComponent,
})

function RouteComponent() {
  const {project: slug} = Route.useParams()

  return (
    <LoadCurrentProject slug={slug}>
      <Outlet />
    </LoadCurrentProject>
  )
}
