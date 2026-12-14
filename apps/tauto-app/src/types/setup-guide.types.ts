import type { ReactNode } from 'react';

/**
 * Setup guides — step-by-step instructions for tenant features that cannot
 * work until the admin obtains something outside Tauto: a Kubernetes
 * ServiceAccount token, an OIDC client, a SCIM bearer token, a VPN config.
 *
 * Structure is data so the renderer owns numbering, filtering and semantics.
 * Prose leaves are `ReactNode` so guides can use `<Code>`, `<strong>` and
 * `<Anchor>` without a markdown parser.
 */
export type SetupGuideId =
  | 'kubernetes'
  | 'sso'
  | 'sso-role-mapping'
  | 'scim'
  | 'two-factor'
  | 'vpn-wireguard'
  | 'vpn-openvpn'
  | 'vpn-tailscale'
  | 'billing-payment-method';

export type SetupGuideBlock =
  | { kind: 'text'; body: ReactNode }
  | { kind: 'code'; label?: string; code: string }
  /** A single copyable value, e.g. the SCIM base URL. */
  | { kind: 'copy'; label: string; value: string }
  | { kind: 'note'; tone: 'info' | 'warning'; body: ReactNode }
  /** External documentation. Internal navigation belongs in `cta`. */
  | { kind: 'link'; href: string; label: string };

export interface SetupGuideStep {
  id: string;
  title: string;
  blocks: SetupGuideBlock[];
  /** "You should now have a token starting with eyJ…" — closes the loop. */
  result?: ReactNode;
  /** `warning` paints an amber marker; use it for destructive consequences. */
  tone?: 'default' | 'warning';
  /**
   * `false` drops the step before render, so the remaining ordinals stay
   * contiguous without the guide author renumbering anything.
   */
  when?: boolean;
}

export interface SetupGuideCta {
  label: string;
  /** Always built from `ROUTES` — never a hardcoded path. */
  href: string;
  disabled?: boolean;
  /** Shown in a tooltip when `disabled`; usually a capability reason. */
  disabledReason?: string;
}

export interface SetupGuide {
  id: SetupGuideId;
  title: string;
  subtitle?: string;
  /** Rough time to complete, e.g. "~5 min". */
  estimate?: string;
  /** Plain strings: one bullet each, and the text is its own key. */
  prerequisites?: string[];
  steps: SetupGuideStep[];
  cta: SetupGuideCta;
}

/** Everything a guide builder needs that is only known at runtime. */
export interface SetupGuideContext {
  namespace: string;
  canWrite: boolean;
  writeDisabledReason?: string;
  /** Live values a guide interpolates, e.g. `{ scimBaseUrl }`. */
  values?: Record<string, string | number | undefined>;
}

export type SetupGuideBuilder = (ctx: SetupGuideContext) => SetupGuide;

/**
 * The "Test connection" affordance. A drawer prop rather than guide data: the
 * runners already live in hooks at the call site (`useK8sActions.handleTest`,
 * `useSsoActions.handleTest`), and keeping them out of the registry is what
 * lets guide content stay pure and server-safe to reason about.
 */
export interface SetupGuideTest {
  label: string;
  run: () => Promise<{ success: boolean; message: string }>;
  /** Set when the test cannot run yet, e.g. the config must be saved first. */
  unavailableReason?: string;
}
