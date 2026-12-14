'use client';

import { StatusBadge } from '@/components/ui/data-display/StatusBadge';

export default function StatusCell({ value }: { value: string }) {
  return <StatusBadge status={value} />;
}
