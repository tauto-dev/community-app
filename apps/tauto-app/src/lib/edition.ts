import type { ApiPublicConfig } from '@/lib/api/root-config';

/** True only for the self-hosted community edition; an absent edition means cloud. */
export const isCommunity = (config: Pick<ApiPublicConfig, 'edition'>): boolean =>
  config.edition === 'community';
