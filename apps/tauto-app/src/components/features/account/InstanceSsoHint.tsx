import { Text } from '@mantine/core';

/**
 * Community, password account, instance SSO configured: signing in with SSO makes a
 * different account (linking a password account is parked, API issue 01).
 */
export function InstanceSsoHint() {
  return (
    <Text size="sm" c="dimmed" role="note">
      This instance also offers sign-in with SSO, but SSO cannot be linked to this password account, and SSO sign-in
      with the same email is refused while this account exists. To switch, ask an administrator to remove this
      account, then sign in with SSO (if new SSO users are allowed) or accept a new invitation. Data and settings
      tied to this account don&apos;t carry over.
    </Text>
  );
}
