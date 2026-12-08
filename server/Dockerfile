# All stages use the same Debian (glibc) image: native modules (sharp, @node-rs/argon2) pick their
# binaries at install time, so building on glibc and running on Alpine (musl) breaks them.
FROM node:26-slim AS base

# Node 25+ no longer ships corepack; keep in sync with `packageManager` in the root package.json
RUN npm install --global pnpm@11.18.0

#
#
# prune the workspace down to the server and its dependencies
FROM base AS setup

WORKDIR /build
COPY . .

RUN pnpm dlx turbo@2.11.14 prune server --docker

#
#
# install and build
FROM base AS builder

WORKDIR /build

COPY --from=setup /build/out/json .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store

COPY --from=setup /build/out/full/ .
RUN pnpm turbo run build --filter server

# production dependencies only; dist is gitignored, so deploy leaves it out
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm --filter server deploy --prod --store-dir /pnpm/store /app
RUN cp -r /build/server/dist /app/dist && chmod +x /app/dist/cli.js

#
#
# run
FROM node:26-slim AS runner

WORKDIR /app

# don't run production as root
RUN groupadd --system --gid 1001 nodejs && \
  useradd --system --uid 1001 --gid nodejs --home /app localy

COPY --from=builder --chown=localy:nodejs /app .

# `localy serve`, `localy worker`, ...
RUN ln -s /app/dist/cli.js /usr/local/bin/localy

USER localy

ENV HOST=0.0.0.0
ENV PORT=4000
ENV NODE_ENV=production

EXPOSE 4000

# node instead of curl: slim images don't ship curl. Only meaningful for `localy serve`.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:' + process.env.PORT + '/health').then(response => process.exit(response.ok ? 0 : 1), () => process.exit(1))"

CMD ["localy", "serve"]
