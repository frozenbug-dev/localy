import {useQuery} from '@rocicorp/zero/react'
import {createFileRoute, Outlet} from '@tanstack/react-router'
import {queries} from 'server/zero/queries'

import {CurrentProjectProvider} from '#/components/features/projects/current-project'
import {Spinner} from '#/components/ui/spinner'

export const Route = createFileRoute('/$workspace/projects/$project')({
  component: RouteComponent,
})

function RouteComponent() {
  const {project: slug} = Route.useParams()
  const [project, result] = useQuery(queries.projectQueries.getProject({slug}))

  if (!project && result.type === 'unknown') {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-muted-foreground flex flex-1 items-center justify-center text-sm">
        This project doesn&apos;t exist or you don&apos;t have access to it.
      </div>
    )
  }

  return (
    <CurrentProjectProvider project={project}>
      <Outlet />
    </CurrentProjectProvider>
  )
}
