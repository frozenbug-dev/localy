import {requireScopes, type McpServer, type ToolAnnotations} from '@modelcontextprotocol/server'
import * as z from 'zod'

import {useWideLog} from '../../lib/logger'
import type {McpScope} from '../../lib/mcp-resource'
import type {UserAuthContext} from '../../zero/schema'
import {Publishing} from '../publishing'
import {agentFacingMessage} from './errors'
import {resolveWorkspaceContext} from './workspace-context'

/** Who is calling: the user the access token was issued to, and the scopes they granted. */
export interface McpPrincipal {
  userId: string
  scopes: readonly string[]
}

type ToolResult = Record<string, unknown>

interface ToolConfig<Input extends z.ZodObject> {
  name: string
  title: string
  description: string
  /** `localy:write` tools make clients ask for write access first (OAuth step-up). */
  scope: McpScope
  annotations?: ToolAnnotations
  input: Input
}

/** A tool registered per request, once the caller is known. */
export interface McpTool {
  register: (server: McpServer, principal: McpPrincipal) => void
}

const WorkspaceInput = z.object({
  workspace: z
    .string()
    .optional()
    .describe('Workspace slug (see list_workspaces). Optional when you belong to one workspace.'),
})

/**
 * A tool acting inside a workspace. It gets the optional `workspace` input and runs with the same
 * context as the app, so Zero mutators and queries apply the user's roles. Writes it makes mark
 * projects for publishing, like in the app.
 */
export function defineTool<Input extends z.ZodObject>(
  config: ToolConfig<Input> & {run: (args: z.infer<Input>, ctx: UserAuthContext) => Promise<ToolResult>}
): McpTool {
  return {
    register(server, principal) {
      registerTool(server, {
        ...config,
        input: config.input.extend(WorkspaceInput.shape),
        async run(args) {
          const {workspace, ...input} = args as z.infer<Input> & z.infer<typeof WorkspaceInput>
          const ctx = await resolveWorkspaceContext(principal.userId, workspace)
          return Publishing.collectProjectChanges(() => config.run(input as z.infer<Input>, ctx))
        },
      })
    },
  }
}

/** A tool about the user rather than one workspace, e.g. listing their workspaces. */
export function defineAccountTool<Input extends z.ZodObject>(
  config: ToolConfig<Input> & {run: (args: z.infer<Input>, principal: McpPrincipal) => Promise<ToolResult>}
): McpTool {
  return {
    register(server, principal) {
      registerTool(server, {...config, run: args => config.run(args as z.infer<Input>, principal)})
    },
  }
}

function registerTool(
  server: McpServer,
  {run, ...config}: ToolConfig<z.ZodObject> & {run: (args: unknown) => Promise<ToolResult>}
) {
  server.registerTool(
    config.name,
    {
      title: config.title,
      description: config.description,
      inputSchema: config.input,
      annotations: config.annotations,
      scopeChallenge: requireScopes(config.scope),
    },
    async args => respond(() => run(args))
  )
}

/** Successful results go back as JSON (text for the model, structured for clients); known errors as tool errors. */
async function respond(run: () => Promise<ToolResult>) {
  try {
    const result = await run()
    return {content: [{type: 'text' as const, text: JSON.stringify(result, null, 2)}], structuredContent: result}
  } catch (error) {
    const message = agentFacingMessage(error)
    if (!message) useWideLog().error(error as Error)
    return {
      isError: true,
      content: [
        {type: 'text' as const, text: message ?? 'Something went wrong on the Localy server. Try again later.'},
      ],
    }
  }
}
