# Server image for community-app (ghcr.io/<owner>/community-app). Self-contained: builds with
# plain `docker build -f docker/tauto-app.Dockerfile .` from the repo root, or with
# docker/docker-bake.hcl. The context is the repo root because the app imports
# packages/ui; .dockerignore applies.
#
# One image for every self-hoster: nothing is baked in but the build args below;
# server-side settings come from the container environment (APP_URL included: it
# overrides NEXT_PUBLIC_APP_URL at run time).
FROM node:22.23.2-trixie-slim AS build
# Building on WSL2 with an AVX-512 CPU, `yarn install` can fail with
# "ossl_gcm_stream_update:cipher operation failed": pass
# --build-arg OPENSSL_ia32cap=:~0x10000 to keep OpenSSL off its AVX-512 path.
ARG OPENSSL_ia32cap
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Manifests first, so code changes reuse the install layer. Every workspace
# manifest, so the frozen lockfile matches. --ignore-scripts: no dependency needs
# an install script to build.
COPY package.json yarn.lock .npmrc ./
COPY apps/tauto-app/package.json apps/tauto-app/
COPY packages/ui/package.json packages/ui/
RUN yarn install --frozen-lockfile --ignore-scripts --network-timeout 600000
COPY packages/ packages/
COPY apps/tauto-app/ apps/tauto-app/
# Declared after the install, so changing one keeps that layer.
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_OTP_AUTH_ENABLED
RUN yarn workspace tauto-app build \
    && mkdir -p apps/tauto-app/public /next-cache

FROM gcr.io/distroless/nodejs22-debian13:nonroot
# The standalone output mirrors the monorepo; server.js runs from its app dir.
WORKDIR /app/apps/tauto-app
COPY --from=build /app/apps/tauto-app/.next/standalone /app
COPY --from=build /app/apps/tauto-app/.next/static ./.next/static
COPY --from=build /app/apps/tauto-app/public ./public
# Next writes its cache here at runtime; everything else stays root-owned.
COPY --from=build --chown=65532:65532 /next-cache ./.next/cache
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
# distroless "nonroot", numeric so Kubernetes can verify runAsNonRoot.
USER 65532:65532
EXPOSE 3000
CMD ["server.js"]
