import { Code } from '@mantine/core';
import { ROUTES } from '@/config/constants';
import type { SetupGuide, SetupGuideContext } from '@/types';

/**
 * Backend source of truth: api/tenant/routes/v1/scim.py and sso.py.
 * The token is stored as a SHA-256 hash and shown exactly once, and there is
 * no test endpoint — verification happens in the IdP.
 */
export function scimGuide(ctx: SetupGuideContext): SetupGuide {
  const scimBaseUrl = ctx.values?.scimBaseUrl;
  const connectionId = ctx.values?.connectionId;

  return {
    id: 'scim',
    title: 'Provision users from your IdP',
    subtitle: 'New joiners and leavers sync automatically over SCIM',
    estimate: '~10 min',
    prerequisites: [
      'An SSO connection that already works',
      'An IdP plan that includes provisioning (Okta, Entra ID, OneLogin, …)',
    ],
    steps: [
      {
        id: 'base-url',
        title: 'Copy the SCIM base URL',
        blocks: [
          ...(scimBaseUrl
            ? ([{ kind: 'copy', label: 'SCIM base URL', value: String(scimBaseUrl) }] as const)
            : ([
                {
                  kind: 'text',
                  body: 'Enable SCIM on the connection to reveal this workspace’s base URL.',
                },
              ] as const)),
          {
            kind: 'text',
            body: (
              <>
                Your IdP calls this the <Code>SCIM connector base URL</Code> or just{' '}
                <Code>Base URL</Code>. Paste it exactly — no trailing slash.
              </>
            ),
          },
        ],
      },
      {
        id: 'token',
        title: 'Generate the bearer token',
        blocks: [
          {
            kind: 'text',
            body: 'Tauto stores only a hash of the token, so it is shown once at generation and cannot be recovered afterwards. Copy it straight into your IdP.',
          },
          {
            kind: 'note',
            tone: 'warning',
            body: 'Regenerating invalidates the old token the moment you do it. Provisioning stops until the new one is saved in the IdP, so do both in one sitting.',
          },
        ],
        result: 'A token in your clipboard and an "API token" field waiting for it.',
      },
      {
        id: 'idp-app',
        title: 'Fill in the IdP provisioning app',
        blocks: [
          {
            kind: 'text',
            body: 'Open the provisioning or SCIM tab of the app you created for SSO, paste the base URL and token, and enable the operations you want — create, update, deactivate.',
          },
          {
            kind: 'note',
            tone: 'info',
            body: 'There is no test button here: your IdP’s own "Test connection" is the check. It calls /ServiceProviderConfig and reports what Tauto supports.',
          },
        ],
      },
      {
        id: 'assign',
        title: 'Assign the groups that should have access',
        blocks: [
          {
            kind: 'text',
            body: 'Members appear in this workspace as they are assigned in the IdP, and are deactivated when they are unassigned or leave the directory.',
          },
          {
            kind: 'text',
            body: 'Pair this with role mapping if you also want the IdP to decide what each member can do.',
          },
        ],
        result: 'Joiners and leavers handled by your directory instead of by hand.',
      },
    ],
    cta: {
      label: 'Open SSO connection',
      href:
        typeof connectionId === 'number'
          ? ROUTES.ssoEdit(ctx.namespace, connectionId)
          : ROUTES.sso(ctx.namespace),
      disabled: !ctx.canWrite,
      disabledReason: ctx.writeDisabledReason,
    },
  };
}
