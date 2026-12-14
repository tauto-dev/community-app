import type { components } from '../generated/root';
import { BaseEntity } from '../common.types';

/** A pending invitation as the API lists it, plus the table's row flags. */
export type Invitation = Omit<BaseEntity, 'name'> &
  components['schemas']['PendingInvitation'] & { disableActions?: boolean };

export interface InvitationContextValue {
  pendingInvitationsCount: number;
  refresh: () => Promise<void>;
}
