/**
 * Branded Google / GitHub / Microsoft sign-in buttons, then an "or" divider before the
 * app's own form. Each app fetches its provider list server-side and decides
 * where a click goes (`onSelect`).
 */

'use client';

import { Divider, Stack, Text, UnstyledButton } from '@mantine/core';

import { colors } from '../tokens';

// Provider marks keep the colours their brand guidelines fix (colors.thirdParty).
const { google, github, microsoft } = colors.thirdParty;

export interface OAuthProvider {
  id: string;
  name: string;
  /** "google", "github" or "microsoft" (the logo and colours); defaults to `id`. */
  provider_type?: string;
  /** The whole button text; defaults to "Continue with {name}". */
  label?: string;
}

export interface OAuthButtonsProps {
  providers: OAuthProvider[];
  /** Start the provider's sign-in, usually a full page load to a route that redirects. */
  onSelect: (providerId: string) => void;
  /** Optional heading shown above the provider buttons (e.g. when intent=register) */
  heading?: string;
}

/* ── Inline SVG logos (avoids icon-library mismatches) ────────── */

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill={google.red} d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill={google.blue} d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill={google.yellow} d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.08 24.08 0 0 0 0 21.56l7.98-6.19z" />
    <path fill={google.green} d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const GitHubLogo = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const MicrosoftLogo = () => (
  <svg width="18" height="18" viewBox="0 0 21 21">
    <rect x="1" y="1" width="9" height="9" fill={microsoft.red} />
    <rect x="11" y="1" width="9" height="9" fill={microsoft.green} />
    <rect x="1" y="11" width="9" height="9" fill={microsoft.blue} />
    <rect x="11" y="11" width="9" height="9" fill={microsoft.yellow} />
  </svg>
);

/* ── Shared button base styles ───────────────────────────────── */

const baseStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  width: '100%',
  height: 42,
  borderRadius: 6,
  fontSize: 14,
  fontWeight: 500,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  cursor: 'pointer',
  transition: 'box-shadow 150ms ease, background 150ms ease',
};

// Light buttons (Google, Microsoft) follow the scheme; GitHub's is always dark.
const lightStyle: React.CSSProperties = {
  ...baseStyle,
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-default)',
  color: 'var(--text-primary)',
};

const githubStyle: React.CSSProperties = {
  ...baseStyle,
  background: github.bg,
  border: `1px solid ${github.bg}`,
  color: github.text,
};

interface ProviderLook {
  Logo: () => React.JSX.Element;
  style: React.CSSProperties;
  /** Background on hover / at rest, for the dark button only. */
  hover?: { on: string; off: string };
}

const LOOKS: Record<string, ProviderLook> = {
  google: { Logo: GoogleLogo, style: lightStyle },
  microsoft: { Logo: MicrosoftLogo, style: lightStyle },
  github: { Logo: GitHubLogo, style: githubStyle, hover: { on: github.hover, off: github.bg } },
};

function renderButton(provider: OAuthProvider, onSelect: (providerId: string) => void) {
  const { Logo, style, hover } = LOOKS[provider.provider_type ?? provider.id] ?? LOOKS.github!;

  return (
    <UnstyledButton
      key={provider.id}
      onClick={() => onSelect(provider.id)}
      style={style}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = 'var(--shadow-sm)';
        if (hover) el.style.background = hover.on;
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = 'none';
        if (hover) el.style.background = hover.off;
      }}
    >
      <Logo />
      <span>{provider.label ?? `Continue with ${provider.name}`}</span>
    </UnstyledButton>
  );
}

export function OAuthButtons({ providers, onSelect, heading }: OAuthButtonsProps) {
  if (!providers || providers.length === 0) return null;

  return (
    <>
      {heading && (
        <Text size="xs" fw={500} c="dimmed" ta="center" mb={-4}>
          {heading}
        </Text>
      )}
      <Stack gap="xs">
        {providers.map((provider) => renderButton(provider, onSelect))}
      </Stack>

      <Divider label="or" labelPosition="center" my="sm" />
    </>
  );
}
