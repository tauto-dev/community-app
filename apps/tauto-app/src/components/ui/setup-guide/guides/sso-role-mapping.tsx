import { Code } from '@mantine/core';
import { ROUTES } from '@/config/constants';
import type { SetupGuide, SetupGuideContext } from '@/types';

/**
 * Backend source of truth: api/tenant/routes/v1/sso.py — `is_role_mapping_enabled`
 * (SSOConnection.py:216) requires role_claim AND role_map AND role_sync_mode
 * != 'none'; /sync-users (sso.py:417) returns 400 until all three hold.
 */
export function ssoRoleMappingGuide(ctx: SetupGuideContext): SetupGuide {
  const connectionId = ctx.values?.connectionId;

  return {
    id: 'sso-role-mapping',
    title: 'Map IdP groups to Tauto roles',
    subtitle: 'Let your identity provider decide who can do what',
    estimate: '~10 min',
    prerequisites: ['A working SSO connection you have already tested'],
    steps: [
      {
        id: 'service-account',
        title: 'Give the IdP client permission to read users',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                Role sync reads your directory, so the OIDC client needs its own service account. In
                Keycloak, turn on <Code>Service accounts roles</Code> for the client, then grant it{' '}
                <Code>view-users</Code> and <Code>view-clients</Code> from{' '}
                <Code>realm-management</Code>.
              </>
            ),
          },
          {
            kind: 'note',
            tone: 'info',
            body: 'Without these two roles, sync fails with an authorization error even though login itself works fine.',
          },
        ],
      },
      {
        id: 'claim',
        title: 'Find the claim that carries the roles',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                For realm-wide roles use <Code>realm_access.roles</Code>. For roles defined on one
                client, use <Code>resource_access.&lt;client-id&gt;.roles</Code> — the{' '}
                <Code>resource_access.</Code> prefix is what tells Tauto to look up that client in
                Keycloak rather than the realm.
              </>
            ),
          },
          {
            kind: 'note',
            tone: 'info',
            body: (
              <>
                Anything else — <Code>groups</Code>, a custom claim — is treated as realm roles, so
                sync reads the realm role list regardless of what that claim contains.
              </>
            ),
          },
          {
            kind: 'text',
            body: 'Decode a real token rather than guess which one your realm emits:',
          },
          {
            kind: 'code',
            label: 'Inspect an ID token payload',
            code: "echo '<id-token>' | cut -d. -f2 | base64 -d 2>/dev/null | python3 -m json.tool",
          },
        ],
        result: 'The exact claim path, and the literal role values your IdP emits.',
      },
      {
        id: 'map',
        title: 'Write the role map',
        blocks: [
          {
            kind: 'text',
            body: 'Keys are the values your IdP sends; values are Tauto role names that must already exist in this workspace.',
          },
          {
            kind: 'code',
            label: 'Role map',
            code: '{\n  "platform-admins": "admin",\n  "sre": "operator",\n  "developers": "viewer"\n}',
          },
          {
            kind: 'note',
            tone: 'info',
            body: 'An IdP value with no entry here is ignored — mapping is opt-in, so a stray directory group cannot grant access by accident.',
          },
        ],
      },
      {
        id: 'sync-mode',
        title: 'Choose how strictly to sync',
        tone: 'warning',
        blocks: [
          {
            kind: 'text',
            body: (
              <>
                <strong>Additive</strong> adds mapped roles and leaves everything else alone.{' '}
                <strong>Strict</strong> makes the IdP the only source of truth — roles a member has
                in Tauto but not in the IdP are removed on their next login.
              </>
            ),
          },
          {
            kind: 'note',
            tone: 'warning',
            body: (
              <>
                Under Strict, a member whose IdP groups do not map to their current roles has those
                roles removed. Tauto refuses to strip the <strong>last</strong> remaining admin —
                on login and on bulk sync alike — so the workspace cannot end up with nobody in
                charge. Every other role is the IdP’s to decide.
              </>
            ),
          },
          {
            kind: 'text',
            body: 'All three fields must be set before sync runs at all — claim, map, and a mode other than None.',
          },
          {
            kind: 'note',
            tone: 'info',
            body: (
              <>
                Under Strict, a member removed from the IdP entirely — not just re-assigned — is
                deactivated the next time Sync runs, the same soft-disable SCIM deactivation uses.
                By default nothing runs this on a schedule: it happens on login, on{' '}
                <strong>Sync Users</strong>, and when a connection is enabled. Turn on{' '}
                <strong>Automatic Sync</strong> below to run it periodically in the background
                (opt-in, off by default) instead of waiting for one of those. For deactivation the
                moment someone is removed rather than on the next sync, set up SCIM provisioning
                instead — the IdP pushes deactivation immediately rather than waiting to be asked.
              </>
            ),
          },
        ],
        result: 'Sync becomes available; enabling the connection also triggers one automatically.',
      },
    ],
    cta: {
      label: 'Edit role mapping',
      href:
        typeof connectionId === 'number'
          ? ROUTES.ssoEdit(ctx.namespace, connectionId)
          : ROUTES.sso(ctx.namespace),
      disabled: !ctx.canWrite,
      disabledReason: ctx.writeDisabledReason,
    },
  };
}
