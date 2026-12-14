#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

has_violation=0
match_file="/tmp/tauto-client-boundary-match.$$"

for file in $(find "$ROOT_DIR/src" -type f \( -name '*.ts' -o -name '*.tsx' \)); do
  if ! grep -q '^"use client"\|^'"'"'use client'"'"'' "$file"; then
    continue
  fi

  if grep -nE 'config\.api\.(rootURL|tenantURL)' "$file" >"$match_file" 2>/dev/null; then
    if printf '%s\n' "$file" | grep -q '/stories/'; then
      continue
    fi

    echo "Client/backend boundary violation: ${file#$ROOT_DIR/}" >&2
    cat "$match_file" >&2
    has_violation=1
  fi
done

rm -f "$match_file" || true

# Edition barrel leak check: src/edition/index.ts is imported by client code, so
# every module it re-exports must be 'use client'/'use server' or free of
# server-only imports (a plain re-export of a logger-using module leaks pino
# into the client bundle). Direct imports only; server helpers go in server.ts.
barrel="$ROOT_DIR/src/edition/index.ts"
for spec in $(grep -oE "from '@/[^']+'" "$barrel" | cut -d"'" -f2); do
  base="$ROOT_DIR/src/${spec#@/}"
  mod=""
  for ext in .ts .tsx /index.ts /index.tsx; do
    [ -f "$base$ext" ] && mod="$base$ext" && break
  done
  [ -n "$mod" ] || continue
  if grep -qE "^['\"]use (client|server)['\"]" "$mod"; then
    continue
  fi
  if grep -nE "from ['\"](pino|server-only|next/headers|@/lib/logger/server)['\"]" "$mod" >"$match_file" 2>/dev/null; then
    echo "Edition barrel leak: ${mod#$ROOT_DIR/} has server-only imports but no 'use client'/'use server'" >&2
    cat "$match_file" >&2
    has_violation=1
  fi
done

rm -f "$match_file" || true

if [ "$has_violation" -ne 0 ]; then
  exit 1
fi

echo "Client/backend boundary check passed."
