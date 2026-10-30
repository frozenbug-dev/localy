# Localy

To get started developing in this codebase, you need the following prerequisites:

- [Docker](https://docs.docker.com/engine/install/) [(MacOS](https://docs.docker.com/desktop/setup/install/mac-install/), [Windows](https://docs.docker.com/desktop/setup/install/windows-install/))
- [mise-en-place](https://mise.jdx.dev/)

Once you have these set up, `mise` will take care of the heavy-lifting:

```zsh
mise install
mise init
```

> [!note]
> `mise` installs the correct versions for all tools automatically. If you need other tools like `aws-cli`, `stripe`, etc. just do `mise use aws-cli` and it will be added to [`mise.toml`](./mise.toml).

## Development

To start developing, run `mise up` (or `pnpm dev`). This uses `turbo` behind the scenes and it will automatically start all requried applications for you to get started.

## Environment variables

In the `server/` we use the `lib/env.ts` file to define and validate all environment variables. The general rule is to have default values for ALL variables. When a variable is required for a feature to work you still need to make that var optional, just block that code path if the variable is missing and warn the user via logging.

In the client code avoid using build-time environment variables (i.e. `VITE_*` variables) because they break [12-factor](https://12factor.net/). The web is served via Caddy, see the example [`Caddyfile`](./web/docker/Caddyfile) for an example of how to use environemnt variables in production where Caddy will handle replacement at runtime. Furthermore, the API URL's will be proxied, see [`vite.config.ts`](./web/vite.config.ts), so use relative paths in case of new servers.

## Commands

To inspect all available commands, you have 2 utilities: `mise run` for mise-related commands and `pnpm run` for commands in every `package.json`.

## Code style and guidance

Follow the explanations in [AGENTS.md](./AGENTS.md), [`.agents/docs/`](./.agents/docs/) and [UI docs](./web/src/components/docs/) for code styles and guidelines for you or for LLM agents.
