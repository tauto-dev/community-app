# @tauto/ui

The Tauto design system, used by the app (`apps/tauto-app`): design tokens, the CSS
variables built from them, the Mantine theme, a Tailwind preset and a few leaf
components.

A yarn workspace, source-only: each app compiles it
(`transpilePackages: ['@tauto/ui']`). Edits show up in both apps right away,
dev servers included; there is nothing to build or sync.

## What is inside

| Import | Content |
|---|---|
| `@tauto/ui/tokens` | `colors`, `scales`, `typography`, `radius`, `spacing`, `shadows`, `motion`, `mantineConfig`, `Scale` |
| `@tauto/ui/theme` | `createTautoTheme()`, `tautoCssVariablesResolver`, `generateRootCss()`, `componentOverrides` |
| `@tauto/ui/tailwind-preset` | Tailwind 3 preset: every color family mapped to the config (CSS variables), dark mode, keyframes |
| `@tauto/ui` | everything above, plus `cn` and the components below |

### Components

| Component | Use |
|---|---|
| `StatCard` | Metric tile: label, value, optional hint, footer, icon, link |
| `InsightCard` | Card frame for a chart or table: icon, title, description, header slot, empty state |
| `StatusBadge` | Status chip on the shared status scale (`overrides` maps an app's own statuses) |
| `EmptyState`, `LoadingState`, `InlineLoader`, `ActionSpinner` | Empty and loading states |
| `RouteError`, `ErrorDetails` | Error-boundary body (full screen or `inline` in a shell); dev-only details |
| `CenteredContainer`, `Logo` | Sign-in card with the logo (the logo SVGs ship with the package) |
| `TwoFactorCodeStep` | Authenticator / backup code step; the app passes its form action |
| `SignInFlow` | The sign-in screen: email first, then password (optional email code, register step); the app passes its actions |
| `OAuthButtons` | Google / GitHub / Microsoft sign-in buttons and the "or" divider; the app decides where a click goes |
| `PageBanner` | Page header: icon tile, title, subtitle, breadcrumbs, actions |
| `TableLayout`, `TableHead`, `TableHeadCell`, `TableRow`, `TableCell`, `DetailTable` | Tables: card frame, sticky brand-tinted header, rows; label/value detail table |
| `LogoutButton` | Sign-out button; the app passes its sign-out action |
| `AppFrame`, `AccountMenu`, `AppearanceToggle` | Signed-in frame: header (logo, account menu), sidebar (`FrameNavItem`s), banner, top bar, footer |
| `SectionNavPage`, `SectionNav`, `CollapsibleSection` | Account/settings page: sticky section nav over foldable cards |
| `PasswordForm`, `OtpVerifyForm`, `TwoFactorSettings` | Change/set password with an emailed code, TOTP management; the app passes its Server Actions |
| `FormSection` | Titled form section |
| `FadeUp`, `AnimatedCounter` | Entrance and count-up motion (respects reduced motion) |

### Colors

`src/colors.config.ts` holds every color of both apps: 11-step scales (blue
brand, zinc gray, red, orange, amber, lime, green, teal, cyan, indigo,
violet, pink), neutral roles, status, charts, code-editor syntax, terminal,
shadows. Edit a value and both apps follow (dev servers hot-reload):

- `generateRootCss()` emits `--color-{scale}-{50..950}` (+ `-rgb`), `--bg-*`,
  `--text-*`, `--status-*`, `--series-*`, `--code-*`, and the xyflow `--xy-*`
  variables (`theme/vendorVars.ts`).
- `createTautoTheme()` registers every Mantine color name from it (`violet`
  and `blue` = brand, `grape` = the violet hue, `yellow` = amber), and
  `tautoCssVariablesResolver` is the Mantine variables resolver both apps use.
- The Tailwind preset replaces Tailwind's palette: every family resolves to a
  config scale.

`test/contrast.test.ts` gates WCAG contrast; `../../scripts/check-colors.mjs`
(in `yarn ci`) fails on any color literal outside the config.

### Triplet themes

Every theme is three colours, `{ base, content, signal }` (`triplets`: lime
default, glacier, ultraviolet, rose, ocean). `themes` derives each one's brand
and gray ramps, both schemes' neutrals (dark: base page, content text; light:
the swap) and the signal roles (`--signal`, `--signal-hover`, `--on-signal`).
Filled primary components are the signal with base-coloured labels. Brand
roles in CSS, Mantine and Tailwind all read `var(--color-brand-*)` / the
`--n*-*` neutrals, and `generateRootCss()` emits a `:root[data-accent="…"]`
palette block per triplet, so
setting the attribute re-themes the page with no React re-render. `theme/accent.ts`:
`accentScript()` (inline `<head>` script, applies the `tauto_accent` cookie
before paint), `applyAccent()` (attribute + cookie), `currentAccent()`,
`isAccent()`. In JS, use `brandVar(500)` instead of `colors.brand[i]`.

### Fonts

`next/font` cannot live in a library. Each app loads Geist Sans, Geist Mono and
Barlow Semi Condensed (`--font-display-loaded`) itself; the tokens only
reference the CSS variables.

## Checks

```bash
yarn typecheck
yarn test       # components + contrast
```
