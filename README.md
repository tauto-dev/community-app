<div align="center">

# Tauto Web

**The web interface of Tauto, self-hosted Ansible automation.**

Projects, inventories, credentials, plays, schedules, workflows and run history, in one place.

[![License: AGPL v3](https://img.shields.io/badge/license-AGPL%20v3-blue.svg)](LICENSE)
[![CI](https://github.com/tauto-dev/community-app/actions/workflows/ci.yml/badge.svg)](https://github.com/tauto-dev/community-app/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000.svg?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Node 22](https://img.shields.io/badge/node-22-5FA04E.svg?logo=nodedotjs&logoColor=white)](.nvmrc)
[![GitHub stars](https://img.shields.io/github/stars/tauto-dev/community-app?style=social)](https://github.com/tauto-dev/community-app/stargazers)

[API and self-hosting](https://github.com/tauto-dev/community-api) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

</div>

> [!TIP]
> **Rather not run it yourself?** Tauto Cloud is the managed version: hosted runners, SSO,
> billing by the minute, nothing to install. See [tauto.dev](https://tauto.dev).

This repository is the web app of the **community edition**. It talks to the Tauto root and tenant
APIs, published in [`community-api`](https://github.com/tauto-dev/community-api).

## Features

- **Visual editors**: build plays, inventories and workflows on a canvas.
- **Live runs**: follow logs as they stream, per-host results and drift reports.
- **Inventories**: static hosts and groups, or synced from AWS, Azure, Google Cloud and VMware.
- **Workflows**: chain plays with conditions and approval steps.
- **Surveys**: ask for extra variables at launch, with types and checks.
- **Access control**: roles and permissions, TOTP, optional OIDC single sign-on, API tokens.
- **Light and dark themes**, with several colour themes to pick from.

## Quick start

To install Tauto on a server, follow the self-hosting guide in
[`community-api`](https://github.com/tauto-dev/community-api): it runs this app with the APIs.

The published image is `ghcr.io/tauto-dev/community-app`. It reads its settings from the
environment at run time (API URLs, the cookie encryption key, `APP_URL`); every variable is in
`apps/tauto-app/.env.example`. To build it yourself, from the repository root:

```bash
docker buildx bake -f docker/docker-bake.hcl
```

## Development

Node 22 and Yarn 1.

```bash
yarn install
cp apps/tauto-app/.env.example apps/tauto-app/.env.local   # then fill it in
yarn dev                                                   # http://localhost:3000
yarn ci                                                    # every check CI runs
```

To run the whole stack from source (APIs, this app, a local cluster), follow the development
guide in [`community-api`](https://github.com/tauto-dev/community-api).

| Part | What |
|---|---|
| `apps/tauto-app` | The Next.js 16 app (React 19, Mantine, Tailwind) |
| `packages/ui` | The design system: colours, tokens and theme |

## Community edition or Tauto Cloud

The community edition is complete and free: one workspace, your own cluster, your own data.
Tauto Cloud adds managed runners, several workspaces, SSO with SCIM provisioning and e-mail
notifications. Compare them on [tauto.dev](https://tauto.dev).

## Contributing

Bug reports, fixes and small features are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md)
first: pull requests need a signed [CLA](CLA.md), and are re-applied in the maintainers' repository.

Report vulnerabilities privately, as [`SECURITY.md`](SECURITY.md) explains. Everyone here follows
the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributors

<a href="https://github.com/tauto-dev/community-app/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=tauto-dev/community-app" alt="Contributors" />
</a>

## Star history

<a href="https://star-history.com/#tauto-dev/community-app&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=tauto-dev/community-app&type=Date&theme=dark" />
    <img alt="Star history chart" src="https://api.star-history.com/svg?repos=tauto-dev/community-app&type=Date" />
  </picture>
</a>

## License

[GNU Affero General Public License v3](LICENSE). Running a changed version as a network service
means offering its source to its users.
