import {
  FolderLibraryIcon,
  Settings02Icon,
  SourceCodeIcon,
  TranslateIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import {useQuery} from '@rocicorp/zero/react'
import {useParams} from '@tanstack/react-router'
import {useState} from 'react'
import {queries} from 'server/zero/queries'
import type {Project} from 'server/zero/schema'

import {SidebarCollapsible} from '#/components/blocks/sidebar/sidebar-collapsible.tsx'
import {SidebarSubMenu, type SidebarSubMenuItem} from '#/components/blocks/sidebar/sidebar-sub-menu.tsx'
import {ProjectAvatar} from '#/components/features/projects/project-avatar'

export function ProjectsMenu() {
  const {workspace, project: currentProjectSlug} = useParams({strict: false})
  const [projects, result] = useQuery(queries.projectQueries.listProjects())
  const {isExpanded, setExpanded} = useExpandedProjects(currentProjectSlug)

  if (projects.length === 0 && result.type !== 'unknown') {
    return <p className="text-muted-foreground px-2 py-1 text-xs">No projects yet.</p>
  }

  return projects.map(project => (
    <SidebarCollapsible
      key={project.id}
      title={project.name}
      leading={<ProjectAvatar project={project} />}
      open={isExpanded(project.slug)}
      onOpenChange={open => setExpanded(project.slug, open)}
    >
      <SidebarSubMenu
        items={projectMenuItems(workspace!, project)}
        className="ml-4 border-l border-sidebar-border pl-1.5"
      />
    </SidebarCollapsible>
  ))
}

/** Projects stay expanded once opened, and the project being navigated to expands automatically. */
function useExpandedProjects(currentProjectSlug: string | undefined) {
  const [expandedSlugs, setExpandedSlugs] = useState(() => new Set(currentProjectSlug ? [currentProjectSlug] : []))
  const [previousProjectSlug, setPreviousProjectSlug] = useState(currentProjectSlug)

  if (currentProjectSlug !== previousProjectSlug) {
    setPreviousProjectSlug(currentProjectSlug)
    if (currentProjectSlug) setExpandedSlugs(slugs => new Set(slugs).add(currentProjectSlug))
  }

  function setExpanded(slug: string, isOpen: boolean) {
    setExpandedSlugs(slugs => {
      const next = new Set(slugs)
      if (isOpen) next.add(slug)
      else next.delete(slug)
      return next
    })
  }

  return {isExpanded: (slug: string) => expandedSlugs.has(slug), setExpanded}
}

function projectMenuItems(workspace: string, project: Project): SidebarSubMenuItem[] {
  const params = {workspace, project: project.slug}

  return [
    {
      key: 'translations',
      title: 'Translations',
      icon: TranslateIcon,
      link: {to: '/$workspace/projects/$project/translations', params},
    },
    {
      key: 'namespaces',
      title: 'Namespaces',
      icon: FolderLibraryIcon,
      link: {to: '/$workspace/projects/$project/namespaces', params},
    },
    {
      key: 'members',
      title: 'Members',
      icon: UserGroupIcon,
      link: {to: '/$workspace/projects/$project/members', params},
    },
    {
      key: 'developer',
      title: 'Developer',
      icon: SourceCodeIcon,
      link: {to: '/$workspace/projects/$project/developer', params},
    },
    {
      key: 'settings',
      title: 'Settings',
      icon: Settings02Icon,
      link: {to: '/$workspace/projects/$project/settings', params},
    },
  ]
}
