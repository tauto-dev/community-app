import type { DepartureCheck } from '@/types';

/**
 * What the member is actually agreeing to, stated in the confirm modal.
 *
 * Leaving reads as reversible — it is not, for the last member: that departure
 * closes the workspace. Saying so at the point of decision is the difference
 * between an informed choice and a surprise.
 */
export function describeLeaveImpact(check?: DepartureCheck | null): string | undefined {
  if (!check) return undefined;

  if (check.member_count <= 1) {
    return 'You are the last member. Leaving closes this workspace: billing ends with a final invoice and a restore link is emailed to you.';
  }

  const remaining = check.member_count - 1;
  const members = `${remaining} ${remaining === 1 ? 'member' : 'members'} will remain`;
  if (check.administrator_count === null) return `${members}.`;

  const admins = check.can_leave ? check.administrator_count - 1 : check.administrator_count;
  return `${members}, ${admins} of whom can administer this workspace.`;
}
