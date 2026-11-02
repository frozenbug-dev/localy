import {useQuery} from '@rocicorp/zero/react'
import {useMatches} from '@tanstack/react-router'
import {Fragment} from 'react'
import {queries} from 'server/zero/queries'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb.tsx'

const projectPageTitles: Record<string, string> = {
  '/$workspace/projects/$project/translations': 'Translations',
  '/$workspace/projects/$project/namespaces': 'Namespaces',
  '/$workspace/projects/$project/members': 'Members',
  '/$workspace/projects/$project/settings': 'Settings',
}

const workspacePageTitles: Record<string, string> = {
  '/$workspace/queue': 'Translation Queue',
}

export function WorkspaceBreadcrumbs() {
  const crumbs = useBreadcrumbs()

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb}>
            {index > 0 && <BreadcrumbSeparator className="text-muted-foreground/50">/</BreadcrumbSeparator>}
            <BreadcrumbItem>
              <BreadcrumbPage className={index < crumbs.length - 1 ? 'text-muted-foreground' : 'font-medium'}>
                {crumb}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function useBreadcrumbs() {
  const leaf = useMatches().at(-1)
  const projectSlug = (leaf?.params as {project?: string} | undefined)?.project
  const [project] = useQuery(projectSlug && queries.projectQueries.getProject({slug: projectSlug}))

  if (!projectSlug) return [(leaf && workspacePageTitles[leaf.routeId]) ?? 'Projects']

  const projectName = project?.name ?? projectSlug
  const pageTitle = leaf ? projectPageTitles[leaf.routeId] : undefined
  return pageTitle ? [projectName, pageTitle] : [projectName]
}
