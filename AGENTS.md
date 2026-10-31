# Localy Agent Guidance

The general rule in this codebase is that code should be simple, self-documenting (small functions with clear names, no shorthands in variables, etc.), logic should not repeat in different places in the codebase, etc. Prefer searching for a utility somewhere else that fits the bill and reuse it, unless updating it would make it harder to reuse.

In general, **code that changes together stays together**, but at the same time there should be a good level of separation of concerns (SoC). SoC does not necessarily mean splitting logic into multiple files, but it does mean that a function should be split into multiple smaller ones if it starts getting overwhelming. Furthermore, the right abstraction is preferred: this means that an abstraction should not limit the user too much, but at the same time it should reduce the amount of code written to achieve the same thing in multiple places.

## Commands

Always use `pnpm`. Check available commands with `pnpm run`. Avoid using `npx`, instead resort to `pnpm dlx` or just `pnpm` for locally installed binaries (e.g. `pnpm vitest`, `pnpm playwright`, etc.).

We also use `mise` for tooling management, it can also be used.

Always run `pnpm fmt`, `pnpm lint` and `pnpm typecheck` after work.

## Reference Docs

For detailed guidance on specific topics, refer to:

- [Code Style](.agents/docs/code-style.md) — naming conventions, factory functions, comments, file organization, error classes
- [Creating Components](.agents/docs/creating-components.md) — `ui/` vs `blocks/`, tailwind-variants, polymorphic `render={}`, storybook, animation, form components
- [General Frontend Guidance](.agents/docs/general-frontend-guidance.md) — TanStack Query, Zero client, overlays, forms, query params
- [Creating API Routes](.agents/docs/creating-api-routes.md) — Hono + OpenAPI, domain-driven structure, errors, auth, Scalar, Drizzle
- [DB Schema Management](.agents/docs/db-schema-management.md) — Drizzle tables, relations, migrations, drizzle-zero bridge
- [Realtime Support with Zero](.agents/docs/realtime-with-zero.md) — Zero schema, mutators, queries, assertions, client setup
- [Background Jobs](.agents/docs/background-jobs.md) — OpenWorkflow, defining workflows in `jobs/`, recurring schedules (cron), workers, dashboard
- [File Storage](.agents/docs/file-storage.md) — Flystorage adapter pattern, writing/reading files, directory auto-creation
- [MCP Server](.agents/docs/mcp.md) — OAuth for MCP clients (better-auth), adding tools with `defineTool`, reusing Zero mutators/queries, testing locally
- [UI Patterns](web/src/components/docs/) — Storybook MDX docs for dialogs, forms, and tables

## Ensuring Best Outcomes

- Always ask the user to install libraries instead of doing it yourself, this ensures the libraries are of the correct version
- When in doubt, ask the user for a link to documentation or try to look for it yourself
- When looking for documentation, use `defuddle` to convert the webpage to Markdown via `curl defuddle.md/[url]`
