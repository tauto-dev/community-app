# Tauto Web: notes for coding agents

Tauto is self-hosted Ansible automation. This repository holds its web interface, community
edition, licensed AGPL v3. It talks to the root and tenant APIs of the separate `community-api`
repository.

Read [`README.md`](README.md) first, then [`CONTRIBUTING.md`](CONTRIBUTING.md) for how a change is
merged.

## Layout

Yarn 1 workspaces: one `yarn install` at the root, one `yarn.lock`.

```text
apps/tauto-app/                 the Next.js app (port 3000)
  src/app/                      App Router: authentication/, core/[namespace]/, api/ proxies
  src/components/ui/            UI primitives: buttons, cells, forms, tables, modals
  src/components/features/      domain components: auth, canvas, entity, namespace, workflows
  src/server/actions/           Server Actions: every mutation
  src/server/services/          data fetching for Server Components
  src/lib/, src/hooks/, src/contexts/, src/types/, src/config/
packages/ui/                    @tauto/ui, the design system: colours, tokens, Mantine theme
docker/                         the image (tauto-app.Dockerfile, docker-bake.hcl)
scripts/                        ci-local.sh (yarn ci), colour and dependency checks
```

## Commands

Node 22 or later (the tests do not start on Node 20) and Yarn 1.

```bash
yarn install                                               # at the root only
cp apps/tauto-app/.env.example apps/tauto-app/.env.local   # then fill it in
yarn dev                                                   # http://localhost:3000
yarn workspace tauto-app lint
yarn workspace tauto-app typecheck
yarn workspace tauto-app test                              # Vitest
yarn ci                                                    # every check CI runs
```

`yarn ci` is what `.github/workflows/ci.yml` runs; keep it green.

This is Next.js 16 and React 19. Their APIs differ from older versions: read the guides in
`node_modules/next/dist/docs/` before relying on memory, and check `package.json` for versions.

## Rules

- Server Components by default. Add `'use client'` only for interactivity; client components get
  their data as props.
- Every mutation is a Server Action (`'use server'`), then calls the matching wrapper from
  `@/lib/cache/revalidate`. Forms use `useActionState`, with every submitted field in a real or
  hidden `<input name>`.
- Server-side API calls go through the typed clients in `@/lib/api/fetcher` (`rootApi` for sign-in,
  users and the workspace, `tenantApi` for workspace resources), never raw `fetch`.
- `cookies()` cannot run inside `unstable_cache`: read the token first, then pass it in.
- In a Server Action, re-throw `NEXT_REDIRECT` errors; swallowing them breaks `redirect()`.
- `params` and `searchParams` are promises: await them.
- Settings come from `src/config/env.ts` (server) or `NEXT_PUBLIC_*` (client), never
  `process.env` read elsewhere. A client file never reads the API URLs from `app.config.ts`
  (`yarn workspace tauto-app lint:client-boundaries` checks it).
- Logging: `createServerLogger` from `@/lib/logger/server` on the server, `clientLogger` from
  `@/lib/logger/client` in the browser. No `console.*`.
- Styling: Mantine components, Tailwind for layout. Colours only from `packages/ui`
  (`node scripts/check-colors.mjs` fails on a literal); dark mode through `dark:`.
- Routes through the `ROUTES` helpers in `src/config/constants.ts`, never hand-built paths.
- Files stay under about 300 lines; split them when they grow.
- Never log or return secrets or tokens. A change to sign-in or sessions comes with a test for the
  failure path.

## Pull requests

- Small and focused, one change each. Open an issue first for anything large.
- Conventional commit subjects in plain words, for example `fix: keep the run log scrolled`.
- Contributors sign the CLA ([`CLA.md`](CLA.md)); a bot asks on the first pull request.
- Report vulnerabilities privately, as [`SECURITY.md`](SECURITY.md) says, never in an issue.
