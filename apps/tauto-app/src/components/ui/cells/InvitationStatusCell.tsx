import { StatusBadge } from '@/components/ui/data-display/StatusBadge';

interface InvitationStatusCellProps {
  value?: boolean;
}

export default function InvitationStatusCell({ value }: InvitationStatusCellProps) {
  return <StatusBadge status={value ? 'accepted' : 'pending_invitation'} />;
}
