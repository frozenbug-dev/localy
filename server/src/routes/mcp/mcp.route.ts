import {requireMcpAuth} from '@better-auth/mcp'
import type {OpenAPIHono} from '@hono/zod-openapi'
import {createMcpHandler, type AuthInfo} from '@modelcontextprotocol/server'

import {auth} from '../../lib/auth'
import {MCP_RESOURCE} from '../../lib/mcp-resource'
import {createHono} from '../../lib/util/hono'
import {Mcp} from '../../verticals/mcp'

// Stateless: every MCP request gets a fresh server bound to the token's user. 2025-era clients
// (most clients today) are served through the SDK's stateless fallback.
/** The verified access-token claims `requireMcpAuth` hands over. */
type AccessTokenClaims = Parameters<Parameters<typeof requireMcpAuth>[1]>[1]

const mcpHandler = createMcpHandler(({authInfo}) => Mcp.createLocalyMcpServer(principalOf(authInfo)))

// Verifies the OAuth access token (signature, issuer, audience = this endpoint, expiry) against
// better-auth's JWKS. Without a valid token clients get a 401 pointing at the OAuth metadata.
const handleMcpRequest = requireMcpAuth(
  auth,
  (request, claims) => mcpHandler.fetch(request, {authInfo: toAuthInfo(claims)}),
  {resource: MCP_RESOURCE, challengeScopes: ['localy:read']}
)

export const mcpRouter = createHono().all('/', c => handleMcpRequest(c.req.raw)) as OpenAPIHono

function toAuthInfo(claims: AccessTokenClaims): AuthInfo {
  return {
    token: '',
    clientId: stringClaim(claims.azp) ?? stringClaim(claims.client_id) ?? '',
    scopes: typeof claims.scope === 'string' ? claims.scope.split(' ') : [],
    expiresAt: claims.exp,
    resource: new URL(MCP_RESOURCE),
    extra: {userId: claims.sub},
  }
}

function stringClaim(value: unknown) {
  return typeof value === 'string' ? value : undefined
}

function principalOf(authInfo: AuthInfo | undefined): Mcp.McpPrincipal {
  const userId = authInfo?.extra?.userId
  if (typeof userId !== 'string') throw new Error('MCP request reached the server without a verified user.')
  return {userId, scopes: authInfo!.scopes}
}
