import { notFound } from 'next/navigation';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';

/** Server-only gate for SaaS-only routes: 404 in the community edition. */
export async function requireCloud(): Promise<void> {
  if (isCommunity(await getApiConfig())) notFound();
}
