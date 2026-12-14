# Contributing

Thanks for helping. Bug reports, fixes and small features are welcome as
issues and pull requests on this repository.

## Contributor License Agreement

Before a pull request can be merged you must sign the CLA (a bot comments on
your first pull request with the link). The CLA lets the maintainers reuse your
contribution in other editions of Tauto, including the maintainers' hosted
service, while you keep your copyright. Pull requests without a signed CLA are
not merged.

## How a pull request is merged

This public repository is exported from the maintainers' private development
repository. So a pull request here is reviewed here, then **re-applied by the
maintainers in the private repository** (with your authorship kept in the
commit). The next export brings the change back to this repository (an export
replaces the whole tree, so a change merged here and not first re-applied
privately would be overwritten). Expect the merged change to appear in a later
sync commit, not as your original commit.

For this reason, please:

- keep a pull request small and focused, so it is easy to re-apply;
- do not rebase or force-push it after review starts;
- open an issue first for anything large.

## Before you push

```bash
yarn install
yarn ci
```

`yarn ci` runs lint, type checks, tests, the production build and the
Storybook build, the same checks as the CI workflow.

## Rules that matter here

- Server components fetch and Server Actions mutate; client components get data as props.
- Colors, spacing and typography come from `packages/ui`, never as literals in the app
  (`node scripts/check-colors.mjs` enforces it).
- Never log or return secrets or tokens.
- A change to auth or session handling needs a test for the failure path.

## Commits

Use a short imperative subject, for example `fix: keep the run log scrolled`.
