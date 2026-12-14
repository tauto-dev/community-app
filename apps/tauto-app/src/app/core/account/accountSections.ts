import {
  HiOutlineBell,
  HiOutlineColorSwatch,
  HiOutlineIdentification,
  HiOutlineKey,
  HiOutlineLockClosed,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
} from 'react-icons/hi';
import type { RunOutcome } from '@/server/actions/preferences.actions';
import type { Accent } from '@tauto/ui/tokens';
import type { SessionStatusResult } from '@/server/actions/session-status.actions';
import type { TwoFactorStatus } from '@/types/two-factor.types';
import type { ReactNode } from 'react';
import type { SectionDef } from '@/components/features/namespace/WorkspaceSectionNav';

/** The account page's sections, in nav order. */
export const ACCOUNT_SECTIONS: SectionDef[] = [
  { id: 'section-profile', label: 'Profile & Account', icon: HiOutlineIdentification },
  { id: 'section-appearance', label: 'Appearance', icon: HiOutlineColorSwatch },
  { id: 'section-notifications', label: 'Notifications', icon: HiOutlineBell },
  { id: 'section-sessions', label: 'Sessions', icon: HiOutlineShieldCheck },
  { id: 'section-security', label: 'Security', icon: HiOutlineLockClosed },
  { id: 'section-mcp', label: 'AI assistants', icon: HiOutlineSparkles },
  { id: 'section-tokens', label: 'API Tokens', icon: HiOutlineKey },
];

export interface AccountPageClientProps {
  username: string;
  initial: string;
  tokensContent: ReactNode;
  sessionStatus: SessionStatusResult;
  hasLocalPassword?: boolean;
  /** Community edition: no emailed codes, no set-password flow. */
  community?: boolean;
  /** Community, password account, instance SSO configured: explain that SSO is a separate account. */
  instanceSsoHint?: boolean;
  /** Accent theme saved on the account (null: none saved yet). */
  savedAccent?: Accent | null;
  /** Outcomes of the user's own runs emailed to them. */
  savedRunNotifications?: RunOutcome[];
  twoFactorStatus?: TwoFactorStatus | null;
  /** Public MCP endpoint URL shown in the AI assistants section. */
  mcpUrl: string;
  /** Section to open and scroll to on load (?section=mcp, e.g. from the dashboard MCP hint). */
  openSection?: string;
}
