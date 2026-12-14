/**
 * Next.js Route Handler: GET /api/v1/instance-logo
 *
 * Community only: the instance logo is public (login page). The Root API
 * answers 404 outside the community edition, so this never serves a SaaS logo.
 */

import { NextRequest } from 'next/server';
import { config } from '@/config/app.config';
import { relayLogo } from '@/lib/branding-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return relayLogo(`${config.api.rootURL}/api/v1/instance/logo`, {}, request.headers.get('if-none-match'));
}
