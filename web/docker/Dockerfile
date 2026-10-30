FROM node:24 AS base

#
#
# prune workspace
FROM base AS setup

RUN npm i -g pnpm@11 turbo@2.9.14

WORKDIR /build
COPY . .

RUN pnpm install --frozen-lockfile
RUN pnpm turbo run build --filter web

# deploy production bundle
RUN pnpm --filter web deploy --prod /app
# dist is gitignored so not included by deploy
RUN cp -r /build/web/dist /app/dist

#
#
# load caddy plugin for replacing code in responses at runtime
FROM caddy:2-builder AS caddy-builder

RUN xcaddy build --with github.com/caddyserver/replace-response

#
#
# run server
FROM caddy:2-alpine

# we need curl for healthchecks
RUN apk add --no-cache curl

COPY --from=caddy-builder /usr/bin/caddy /usr/bin/caddy

COPY ./web/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=setup /app/dist /var/www

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:80/ || exit 1

EXPOSE 80
