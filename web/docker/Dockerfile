FROM node:26-slim AS base

# Node 25+ no longer ships corepack; keep in sync with `packageManager` in the root package.json
RUN npm install --global pnpm@11.18.0

#
#
# prune the workspace down to web and its dependencies (it imports types and Zero code from server)
FROM base AS setup

WORKDIR /build
COPY . .

RUN pnpm dlx turbo@2.11.14 prune web --docker

#
#
# install and build the static bundle
FROM base AS builder

WORKDIR /build

# Install after copying the full source, not just the package.json files: `injectWorkspacePackages`
# makes web/node_modules/server a copy taken at install time, so it would otherwise miss server's src.
COPY --from=setup /build/out/json .
COPY --from=setup /build/out/full/ .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store
RUN pnpm turbo run build --filter web

#
#
# caddy with the plugin for replacing values in responses at runtime
FROM caddy:2-builder AS caddy-builder

RUN xcaddy build --with github.com/caddyserver/replace-response

#
#
# serve
FROM caddy:2-alpine

COPY --from=caddy-builder /usr/bin/caddy /usr/bin/caddy

COPY ./web/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /build/web/dist /var/www

EXPOSE 80

# busybox wget ships with alpine, so no curl is needed
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost:80/ || exit 1
