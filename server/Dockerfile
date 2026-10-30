FROM node:24 AS base

#
#
# prune workspace
FROM base AS setup

RUN npm i -g pnpm@11 turbo@2.9.14

WORKDIR /build
COPY . .

RUN turbo prune server --docker

#
#
# transpile code
FROM base AS builder

WORKDIR /build
RUN npm i -g pnpm@11

COPY --from=setup /build/out/json .
RUN pnpm install --frozen-lockfile

COPY --from=setup /build/out/full/ .
RUN pnpm turbo run build --filter server

# deploy production bundle
RUN pnpm --filter server deploy --prod /app
# dist is gitignored so not included by deploy
RUN cp -r /build/server/dist /app/dist

#
#
# run server
FROM node:26-alpine AS runner

# we need curl for healthchecks
RUN apk add --no-cache curl

ARG user=nodejs

# don't run production as root
RUN addgroup -S -g 1001 nodejs && \
  adduser -S -u 1001 -G nodejs ${user}

WORKDIR /app
COPY --from=builder --chown=${user}:nodejs /app .

USER ${user}

ENV HOST=0.0.0.0
ENV PORT=4000
ENV NODE_ENV=production

EXPOSE ${PORT}

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:${PORT}/api/health || exit 1

ENTRYPOINT [ "dist/cli.js" ]
CMD ["serve"]
