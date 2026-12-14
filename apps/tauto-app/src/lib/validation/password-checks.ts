import { DEFAULT_PASSWORD_RULES } from '@/components/ui';

/** Client-side password gate: 8+ chars, the rule set, confirm match, bcrypt's 72-byte limit. */
export function passwordChecks(password: string, confirm: string) {
  const bytes =
    typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(password).length : password.length;
  const withinBcryptLimit = bytes <= 72;
  const meetsLength = password.length >= 8;
  const meetsRules = DEFAULT_PASSWORD_RULES.every((rule) => rule.re.test(password));
  const matchesConfirm = password.length > 0 && confirm === password;
  return {
    withinBcryptLimit,
    canSubmit: meetsLength && meetsRules && matchesConfirm && withinBcryptLimit,
  };
}
