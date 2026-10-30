import {Add01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {Link, useParams} from '@tanstack/react-router'
import {queries} from 'server/zero/queries'

import {PageToolbar} from '#/components/layout/page-toolbar'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '#/components/ui/table'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

import {createProjectDialog} from './create-project-dialog'
import {ProjectAvatar} from './project-avatar'

export function ProjectsOverview() {
  const {workspace} = useParams({from: '/$workspace'})
  const canCreateProjects = useIsWorkspaceAdmin()
  const [projects, result] = useQuery(queries.projectQueries.listProjects())

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageToolbar
        title="Projects"
        actions={
          canCreateProjects && (
            <Button size="sm" onPress={() => void createProjectDialog.open('create-project', {})}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              New project
            </Button>
          )
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-3">Name</TableHead>
            <TableHead>Languages</TableHead>
            <TableHead className="max-w-32 justify-end">Namespaces</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map(project => (
            <TableRow key={project.id} className="h-10">
              <TableCell className="gap-2 px-3">
                <ProjectAvatar name={project.name} />
                <Link
                  to="/$workspace/projects/$project/translations"
                  params={{workspace, project: project.slug}}
                  className="font-medium hover:underline"
                >
                  {project.name}
                </Link>
              </TableCell>
              <TableCell className="gap-1">
                {project.languages.map(language => (
                  <Badge key={language.id} variant={language.isBase ? 'default' : 'outline'} className="h-5 font-mono">
                    {language.code}
                  </Badge>
                ))}
              </TableCell>
              <TableCell className="text-muted-foreground max-w-32 justify-end tabular-nums">
                {project.namespaces.length}
              </TableCell>
            </TableRow>
          ))}
          {projects.length === 0 && result.type !== 'unknown' && (
            <TableRow>
              <TableCell className="text-muted-foreground h-24 justify-center">
                {canCreateProjects
                  ? 'Create your first project to start translating.'
                  : 'You are not part of any project yet.'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
