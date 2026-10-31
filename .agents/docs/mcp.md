# MCP Server

Localy exposes an [MCP](https://modelcontextprotocol.io/) server at `/api/mcp`. AI agents (Claude Code, Cursor, …) can use it to search keys, add keys while coding, fill in missing translations and export files.

## Authentication

better-auth acts as the OAuth 2.1 authorization server (`server/src/lib/auth.ts`):

- `jwt()` signs access tokens and serves the JWKS (`/api/auth/jwks`).
- `mcp()` (`@better-auth/mcp`) adds the OAuth endpoints (`/api/auth/oauth2/*`) and binds tokens to the MCP endpoint (`MCP_RESOURCE` in `server/src/lib/mcp-resource.ts`). It also allows Dynamic Client Registration for clients that need it.
- `cimd()` lets clients identify themselves with Client ID Metadata Documents (the current MCP standard).

Discovery lives at the origin root (`/.well-known/oauth-authorization-server/api/auth`, `/.well-known/oauth-protected-resource/api/mcp`). `server/src/routes/index.ts` forwards it to better-auth, and Vite proxies it in development.

Users sign in on `/auth` and approve the client on `/oauth/consent` (`web/src/components/features/oauth/oauth-consent.tsx`). The `oauthProviderClient()` plugin sends the signed OAuth query along with the sign-in and consent requests. Both routes keep unknown search params (`z.looseObject`) so that query survives.

Scopes:

| Scope          | Allows                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `localy:read`  | every read tool                                                                                   |
| `localy:write` | every write tool; clients without it get an `insufficient_scope` challenge and ask the user again |

Scopes only open the door. Project roles still decide what a user can do, exactly as in the app.

The OAuth tables are in `server/src/db/tables/oauth.ts`. When better-auth changes them, regenerate its schema with `pnpm dlx auth@<version> generate --config src/lib/auth.ts --output <scratch file>` and port the changes over (we use uuid ids).

## How a request is served

`server/src/routes/mcp/mcp.route.ts`:

1. `requireMcpAuth` verifies the bearer token (signature, issuer, audience, expiry) and returns a 401 with discovery hints when it's missing.
2. The verified claims become the SDK's `AuthInfo` (`extra.userId` is the user).
3. `createMcpHandler` builds a fresh, stateless `McpServer` per request (`createLocalyMcpServer` in `server/src/verticals/mcp/server.ts`), with every tool bound to that user. 2025-era clients are served through the SDK's stateless fallback.

## Adding a tool

Tools live in `server/src/verticals/mcp/tools/*.tools.ts`, grouped by what they do, and are registered in `server.ts`.

```ts
export const createNamespace = defineTool({
  name: 'create_namespace',
  title: 'Create namespace',
  description: 'Creates a namespace; each one is published as its own folder of files. Maintainers only.',
  scope: 'localy:write',
  annotations: {openWorldHint: false},
  input: z.object({project: ProjectSlug, name: z.string()}),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    await runMutation(ctx, mutators => mutators.namespaces.create, {
      id: crypto.randomUUID(),
      projectId: project.id,
      name: args.name,
    })
    return {namespace: args.name}
  },
})
```

- **`defineTool`** (`define-tool.ts`) adds the optional `workspace` input and resolves the user's workspace context, so it may be omitted when the user has one workspace. It sets the scope challenge and runs the tool inside `Publishing.collectProjectChanges`, so writes publish like they do in the app. It returns JSON (`structuredContent` plus text) and turns errors into tool errors. Use `defineAccountTool` for tools that aren't about one workspace.
- **Reuse, don't reimplement.** Writes go through the Zero server mutators (`runMutation`). That way permission checks (`assertProjectRole`, `assertCanTranslate`) and side effects (publishing) stay identical to the app. Reads use the Zero query definitions (`runQuery(tx => tx.run(queries.x.fn({args, ctx})))`) or, for new shapes, a Drizzle query behind `resolveProject`, which already checked the user can see the project.
- **Names, not ids.** Inputs take project slugs, language codes, namespace names and key names. `resolve.ts` maps them to ids, and its errors list what exists instead.
- **Errors are for the agent.** Throw `McpToolError` with what went wrong and what to do instead. `ZeroError`s, Zero input validation errors and catalog errors below 500 are passed on. Anything else is logged and reported as a server error.
- **Batches report per item.** Use `forEachItem` (`batch.ts`): every item runs in its own transaction and the result lists failures with their reason, so one forbidden language doesn't undo the rest. Pre-check duplicates (see `create_keys`), because a unique-constraint error would otherwise fail the whole call.
- **I/O uses `snake_case`** keys, and tool names are `snake_case` too.
- **Annotations:** read tools get `readOnlyHint`, destructive ones `destructiveHint`.

## Testing locally

- `curl -X POST http://localhost:3000/api/mcp` should return 401 with a `www-authenticate` header.
- MCP Inspector: `pnpm dlx @modelcontextprotocol/inspector`, transport "Streamable HTTP", URL `http://localhost:3000/api/mcp`. It runs the OAuth flow.
- Claude Code: `claude mcp add --transport http localy http://localhost:3000/api/mcp`, then `/mcp` to sign in.
