'use client';

// Shared with the admin console through the design system (packages/ui).
import { TwoFactorSettings } from '@tauto/ui';
import {
  disable2faAction,
  enable2faAction,
  regenerateBackupCodesAction,
  setup2faAction,
} from '@/server/actions/two-factor.actions';
import type { TwoFactorStatus } from '@/types/two-factor.types';

const ACTIONS = {
  setup: setup2faAction,
  enable: enable2faAction,
  disable: disable2faAction,
  regenerate: regenerateBackupCodesAction,
};

export function TwoFactorSection({ initialStatus }: { initialStatus: TwoFactorStatus | null }) {
  return <TwoFactorSettings initialStatus={initialStatus} actions={ACTIONS} />;
}
