import { Code } from '@mantine/core';
import { ROUTES } from '@/config/constants';
import type { SetupGuide, SetupGuideContext } from '@/types';

/**
 * Backend source of truth: api/tenant/routes/v1/sso.py and sso_auth.py.
 * The callback the IdP must allow is
 * `/api/v1/sso/auth/{namespace}/{connection_id}/callback` (sso_auth.py:352),
 * so the connection has to exist in Tauto before the IdP client can be
 * finished — the guide is ordered around that.
 */
export function ssoGuide(ctx: SetupGuideContext): SetupGuide {
  const connectionId = ctx.values?.connectionId;
  const callbackPath = `/api/v1/sso/auth/${ctx.namespace}/${connectionId ?? '{connection-id}'}/callback`;

  return {
    id: 'sso',
    title: 'Set up single sign-on',
    subtitle: 'Let your team sign in with your identity provider',
    estimate: '~15 min',
    prerequisites: [
      'Admin access to your identity provider (Keycloak, Okta, Entra ID, …)',
      'The realm or tenant your team already signs in to',
    ],
    steps: [
      {
        id: 'create-client',
        title: 'Create a confidential OIDC client in your IdP',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                Tauto authenticates through OpenID Connect. Create a client with a{' '}
                <strong>client secret</strong> — a public client will not work, because the token
                exchange happens server-side.
              </>
            ),
          },
          {
            kind: 'text',
            body: (
              <>
                In Keycloak this is <Code>Clients → Create client</Code> with Client authentication
                on. Leave the redirect URI empty for now; you get the exact value in step 3.
              </>
            ),
          },
        ],
        result: 'A client ID and client secret you can paste into Tauto.',
      },
      {
        id: 'save-connection',
        title: 'Add the connection in Tauto',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                The issuer URL is the realm base, not the login page — it must serve{' '}
                <Code>/.well-known/openid-configuration</Code>. Tauto reads that document to
                discover every other endpoint.
              </>
            ),
          },
          {
            kind: 'code',
            label: 'Issuer discovery check',
            code: 'curl -s https://auth.example.com/realms/main/.well-known/openid-configuration | head',
          },
          {
            kind: 'text',
            body: (
              <>
                Leave <strong>Enforce SSO</strong> off while you are setting up. Scopes can stay at{' '}
                <Code>openid email profile</Code> unless your IdP needs more.
              </>
            ),
          },
        ],
        result: 'A saved connection — still disabled, which is what you want until the test passes.',
      },
      {
        id: 'redirect-uri',
        title: 'Register the callback URL back in your IdP',
        blocks: [
          {
            kind: 'text',
            body: connectionId
              ? 'Add this path to the client’s allowed redirect URIs, prefixed with your Tauto API base URL:'
              : 'Once the connection is saved it gets an ID, and the callback path becomes this — prefixed with your Tauto API base URL:',
          },
          { kind: 'copy', label: 'Redirect URI path', value: callbackPath },
          {
            kind: 'note',
            tone: 'info',
            body: 'Most IdPs reject a login whose redirect URI is not registered character-for-character. Watch for a trailing slash.',
          },
        ],
      },
      {
        id: 'test',
        title: 'Test the connection, then enable it',
        blocks: [
          {
            kind: 'text',
            body: 'The test fetches your IdP’s discovery document and caches it. It catches a wrong issuer or bad credentials before any of your team hits a broken login.',
          },
          {
            kind: 'note',
            tone: 'info',
            body: 'Enabling the connection only adds an SSO option to the login page. Existing passwords keep working until you enforce SSO.',
          },
        ],
        result: 'A green test result, and an SSO button on this workspace’s login page.',
      },
      {
        id: 'enforce',
        title: 'Only then consider enforcing SSO',
        tone: 'warning',
        blocks: [
          {
            kind: 'note',
            tone: 'warning',
            body: (
              <>
                <strong>Enforce SSO disables password login for every member of this workspace.</strong>{' '}
                If the connection breaks, or your own account has no matching IdP identity, nobody
                can get back in to undo it.
              </>
            ),
          },
          {
            kind: 'text',
            body: 'Sign in through SSO yourself in a private window first, and confirm your account maps to an admin role. Enforce only after that works.',
          },
        ],
      },
    ],
    cta: {
      label: connectionId ? 'Edit connection' : 'Add SSO connection',
      href:
        typeof connectionId === 'number'
          ? ROUTES.ssoEdit(ctx.namespace, connectionId)
          : ROUTES.ssoCreate(ctx.namespace),
      disabled: !ctx.canWrite,
      disabledReason: ctx.writeDisabledReason,
    },
  };
}
