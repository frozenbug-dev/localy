import {ENV} from '../env'

/** The MCP endpoint's URL; access tokens are bound to it (their `aud`), so auth and the route share it. */
export const MCP_RESOURCE = new URL('/api/mcp', ENV.PUBLIC_URL).toString()

export const MCP_SCOPES = ['localy:read', 'localy:write'] as const
export type McpScope = (typeof MCP_SCOPES)[number]
