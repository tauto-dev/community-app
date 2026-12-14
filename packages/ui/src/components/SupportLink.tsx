/**
 * Support contact for error boundaries, in both editions. The digest goes in the
 * subject so support can find the matching server log line.
 */

export const SUPPORT_EMAIL = 'support@tauto.dev';

export function SupportLink({ digest }: { digest?: string }) {
  const subject = digest ? `Error ${digest}` : 'Application error';

  return (
    <p className="mt-6 text-sm text-content-secondary">
      Still stuck?{' '}
      <a
        href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`}
        className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
      >
        Contact support
      </a>
    </p>
  );
}
