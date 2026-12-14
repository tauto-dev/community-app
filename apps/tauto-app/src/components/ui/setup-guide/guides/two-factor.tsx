import { ROUTES } from '@/config/constants';
import type { SetupGuide } from '@/types';

/**
 * Backend source of truth: api/tenant/routes/v1/security.py (require_2fa) and
 * api/root/routes/v1/two_factor.py. Unlike the other guides this one has no
 * setup steps — the flag flips instantly. What an admin needs is an honest
 * account of what happens to everyone else afterwards.
 */
export function twoFactorGuide(): SetupGuide {
  return {
    id: 'two-factor',
    title: 'What changes when 2FA is enforced',
    subtitle: 'Read this before you turn it on',
    estimate: '~3 min',
    steps: [
      {
        id: 'effect',
        title: 'Every member is redirected until they enrol',
        blocks: [
          {
            kind: 'text',
            body: 'The next time a member signs in, they are sent to TOTP setup and cannot reach the workspace until they scan the QR code and confirm a code. Nobody is locked out — but nobody gets to postpone it either.',
          },
          {
            kind: 'text',
            body: 'Members who already enrolled from their account settings are unaffected and sign in normally.',
          },
        ],
      },
      {
        id: 'tell-people',
        title: 'Tell your team first',
        tone: 'warning',
        blocks: [
          {
            kind: 'note',
            tone: 'warning',
            body: 'Enforcing without warning means everyone hits the setup screen mid-task, usually without an authenticator app installed. A day of notice avoids the whole thing.',
          },
          {
            kind: 'text',
            body: 'Any TOTP app works — Google Authenticator, 1Password, Bitwarden, Aegis. Members enrol from their own account settings; there is nothing for you to issue.',
          },
        ],
      },
      {
        id: 'backup-codes',
        title: 'Backup codes are the only way back in',
        tone: 'warning',
        blocks: [
          {
            kind: 'text',
            body: 'Enrolment hands out eight one-time backup codes, shown once and stored only as hashes. Each works exactly once, and members can regenerate the set from their account settings at any time.',
          },
          {
            kind: 'note',
            tone: 'warning',
            body: 'There is no admin override. Turning 2FA off requires a valid TOTP or backup code from the member themselves, so someone who loses both their device and their codes cannot be recovered from inside the app at all — it takes an operator with database access.',
          },
          {
            kind: 'text',
            body: 'Say this out loud when you announce the change: save the codes somewhere that is not the phone running the authenticator.',
          },
        ],
      },
      {
        id: 'reversible',
        title: 'It is reversible',
        blocks: [
          {
            kind: 'text',
            body: 'Turning enforcement back off restores password-only sign-in immediately. Members who already enrolled keep their 2FA — it simply stops being mandatory.',
          },
        ],
      },
    ],
    // Not gated on `security:w`: enrolling yourself is something any member can
    // do, and doing it before you enforce is the whole point.
    cta: {
      label: 'Set up 2FA on my account',
      href: ROUTES.ACCOUNT,
    },
  };
}
