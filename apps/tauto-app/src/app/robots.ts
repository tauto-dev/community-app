import type { MetadataRoute } from 'next';
import { getApiConfig } from '@/lib/api/root-config';
import { isCommunity } from '@/lib/edition';
import { config } from '@/config/app.config';

export const dynamic = 'force-dynamic';

// No bot-specific rule below, so the wildcard applies equally to AI crawlers
// (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, etc.) as to Googlebot.
export default async function robots(): Promise<MetadataRoute.Robots> {
  if (isCommunity(await getApiConfig())) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/core/', '/api/', '/authentication/', '/access-denied', '/network-error'],
      },
    ],
    sitemap: `${config.app.url}/sitemap.xml`,
  };
}
