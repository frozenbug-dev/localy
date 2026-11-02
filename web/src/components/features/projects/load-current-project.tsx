import {useQuery} from '@rocicorp/zero/react'
import type {PropsWithChildren} from 'react'
import {queries} from 'server/zero/queries'

import {Spinner} from '#/components/ui/spinner'

import {CurrentProjectProvider} from './current-project'

/** Loads a project by slug and provides it as the current project, with loading and no-access states. */
export function LoadCurrentProject({slug, children}: PropsWithChildren<{slug: string}>) {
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

  return <CurrentProjectProvider project={project}>{children}</CurrentProjectProvider>
}
