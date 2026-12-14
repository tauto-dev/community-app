'use client';

// Shared with the admin console through the design system (packages/ui).
import { PasswordForm } from '@tauto/ui';
import CommunityPasswordForm from './CommunityPasswordForm';
import {
  changePasswordRequestAction,
  changePasswordVerifyAction,
  setPasswordRequestAction,
  setPasswordVerifyAction,
} from '@/server/actions/account.actions';

export default function ChangePasswordForm({
  hasLocalPassword = true,
  community = false,
  hasTotp = false,
}: {
  hasLocalPassword?: boolean;
  community?: boolean;
  hasTotp?: boolean;
}) {
  if (community) return <CommunityPasswordForm hasTotp={hasTotp} />;
  return (
    <PasswordForm
      hasLocalPassword={hasLocalPassword}
      requestAction={hasLocalPassword ? changePasswordRequestAction : setPasswordRequestAction}
      verifyAction={hasLocalPassword ? changePasswordVerifyAction : setPasswordVerifyAction}
    />
  );
}
