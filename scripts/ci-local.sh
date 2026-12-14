#!/usr/bin/env sh
# Runs every CI job locally, cheapest first, stopping at the first failure:
# `yarn ci` (repo root).
set -eu
root="$(cd "$(dirname -- "$0")/.." && pwd)"

step() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }

cd "$root/packages/ui"
step "Design system: types";      yarn -s typecheck
step "Design system: tests";      yarn -s test
step "Colours from config only"; node "$root/scripts/check-colors.mjs"
step "Dependency audit"; node "$root/scripts/audit.mjs"

cd "$root/apps/tauto-app"
step "ESLint";                    yarn -s lint
step "TypeScript";                yarn -s typecheck
step "Client/server boundaries";  yarn -s lint:client-boundaries
step "React Doctor";              yarn -s doctor --blocking error --no-score --no-warnings -y
step "Unit tests";                yarn -s test:coverage
# Placeholder env for the build, so a schema change in src/config/env.ts fails here.
step "Next build"
ROOT_API_URL=http://localhost:5000 \
TENANT_API_URL=http://localhost:5001 \
JWT_COOKIE_ENC_KEY=dGF1dG8tY2ktcGxhY2Vob2xkZXIta2V5LTMyYnl0ZXM= \
NEXT_PUBLIC_APP_URL=http://localhost:3000 \
NEXT_TELEMETRY_DISABLED=1 \
  yarn -s build
step "Storybook build";           NEXT_TELEMETRY_DISABLED=1 yarn -s build-storybook --quiet

printf '\n\033[32m✔ all CI jobs passed\033[0m\n'
