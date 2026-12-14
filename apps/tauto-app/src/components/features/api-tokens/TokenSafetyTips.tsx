import type { IconType } from 'react-icons';
import {
  HiOutlineChevronDown,
  HiOutlineClipboardCopy,
  HiOutlineClock,
  HiOutlineCollection,
  HiOutlineShieldCheck,
  HiOutlineTrash,
} from 'react-icons/hi';

/** Each tip names the control on this page that applies it. */
const TIPS: { icon: IconType; title: string; body: string }[] = [
  {
    icon: HiOutlineClipboardCopy,
    title: 'Copy it when it is shown',
    body: 'The token value is displayed once, right after creation. Store it in a secret manager.',
  },
  {
    icon: HiOutlineCollection,
    title: 'One token per tool',
    body: 'A token per pipeline or assistant lets you revoke one without breaking the others.',
  },
  {
    icon: HiOutlineClock,
    title: 'Let it expire',
    body: 'Pick the shortest expiration that works; "Never" is for tokens you actively watch.',
  },
  {
    icon: HiOutlineTrash,
    title: 'Revoke what is idle',
    body: 'Check "Last used" in the list and revoke tokens nobody uses anymore.',
  },
];

/**
 * Token hygiene guidance as a native disclosure: keyboard and screen-reader
 * accessible without JS, quiet when closed, scannable when open.
 */
export function TokenSafetyTips() {
  return (
    <details className="group rounded-lg bg-surface-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&::-webkit-details-marker]:hidden">
        <HiOutlineShieldCheck size={18} aria-hidden className="shrink-0 text-brand-600 dark:text-brand-300" />
        <span className="font-medium text-content-primary">Keep your tokens safe</span>
        <span className="text-content-muted">· 4 tips</span>
        <HiOutlineChevronDown
          size={16}
          aria-hidden
          className="ml-auto shrink-0 text-content-muted transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-4 px-4 pb-4 pt-1 sm:grid-cols-2">
        {TIPS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-200"
            >
              <Icon size={16} />
            </span>
            <div>
              <p className="text-sm font-medium text-content-primary">{title}</p>
              <p className="mt-0.5 text-sm leading-5 text-content-secondary">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}
