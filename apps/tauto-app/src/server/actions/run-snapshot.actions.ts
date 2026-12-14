'use server';

import type { Run } from '@/types';
import { getSession } from '@/lib/auth/session';
import { getRun } from '@/server/services/api.service';

export async function fetchRunSnapshot(namespace: string, name: string): Promise<Run> {
  const session = await getSession();
  if (!session.isAuthenticated) throw new Error('Not authenticated');
  return getRun(namespace, name);
}
