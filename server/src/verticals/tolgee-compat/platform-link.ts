import {eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {organization} from '../../db/tables/auth'
import {project} from '../../db/tables/projects'
import {findNamespaceId} from './project-data'

interface PlatformLink {
  projectId: string
  keyName: string | undefined
  namespaceName: string | undefined
}

/**
 * Where the in-context editor's "open in platform" link should land: the project's translations page, searching for
 * the key in its namespace. The SDK builds that link from `apiUrl`, so it arrives at the API instead of the app.
 * Undefined when the project doesn't exist. The app checks access after the redirect, so this leaks only slugs.
 */
export async function resolvePlatformLink({projectId, keyName, namespaceName}: PlatformLink) {
  const [location] = await db
    .select({workspaceSlug: organization.slug, projectSlug: project.slug})
    .from(project)
    .innerJoin(organization, eq(organization.id, project.organizationId))
    .where(eq(project.id, projectId))
  if (!location) return undefined

  const search = new URLSearchParams()
  // TanStack Router parses search values as JSON, so a key named e.g. `404` would otherwise arrive as a number.
  if (keyName) search.set('q', JSON.stringify(keyName))
  const namespaceId = await findNamespaceId({projectId, name: namespaceName})
  if (namespaceId !== undefined) search.set('ns', JSON.stringify(namespaceId ?? 'default'))

  const path = `/${encodeURIComponent(location.workspaceSlug)}/projects/${encodeURIComponent(location.projectSlug)}/translations`
  return search.size > 0 ? `${path}?${search}` : path
}
