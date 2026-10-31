import {eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {member, organization, user} from '../../db/schema'
import {toUserAuthContext} from '../../lib/user-auth-context'
import {listForHint, McpToolError} from './errors'

/** The workspaces (organizations) a user belongs to, with their role in each. */
export async function listUserWorkspaces(userId: string) {
  return db
    .select({slug: organization.slug, name: organization.name, role: member.role, organizationId: organization.id})
    .from(member)
    .innerJoin(organization, eq(organization.id, member.organizationId))
    .where(eq(member.userId, userId))
    .orderBy(organization.name)
}

/**
 * The context tools run Zero queries and mutators with. MCP tokens aren't tied to a workspace, so
 * tools name it; it may be omitted when the user belongs to exactly one.
 */
export async function resolveWorkspaceContext(userId: string, workspaceSlug: string | undefined) {
  const [account] = await db.select().from(user).where(eq(user.id, userId))
  if (!account) throw new McpToolError('The signed-in user no longer exists. Reconnect the MCP server.')

  const workspaces = await listUserWorkspaces(userId)
  const slugs = workspaces.map(workspace => workspace.slug)
  const workspace = pickWorkspace(workspaces, workspaceSlug)
  if (!workspace) {
    throw new McpToolError(
      workspaceSlug
        ? `Workspace "${workspaceSlug}" not found. Your workspaces: ${listForHint(slugs)}.`
        : `You belong to several workspaces; pass \`workspace\` (one of: ${listForHint(slugs)}).`
    )
  }

  return toUserAuthContext({
    user: account,
    organization: {id: workspace.organizationId, slug: workspace.slug},
    role: workspace.role,
  })
}

export function pickWorkspace<Workspace extends {slug: string}>(workspaces: Workspace[], slug: string | undefined) {
  if (slug) return workspaces.find(workspace => workspace.slug === slug)
  return workspaces.length === 1 ? workspaces[0] : undefined
}
