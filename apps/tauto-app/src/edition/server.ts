/**
 * Community edition of `./server`: no-ops, same export names. Imports core and
 * types only, never `@/cloud`. `community.test-d.ts` guards against drift.
 */
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import type { ConnectedNetwork } from '@/types';
import type { BillingNotice, BillingQuickSummary } from './types';

export const getVisibleBillingNotice = async (_namespace: string): Promise<BillingNotice | null> => null;
export const getBillingSummary = async (_namespace: string): Promise<BillingQuickSummary | null> => null;
export const initNamespaceBilling = async (_name: string): Promise<string | null> => null;
// Unreachable in community: the pages redirect before rendering these.
export const MarketingHome = (): ReactNode => notFound();
export const NamespacesIndex = async (_: { namespaces: string[] }): Promise<ReactNode> => notFound();
// Connected networks (VPN sidecars) are SaaS-only: undefined hides their form fields.
export const getConnectedNetworkItems = async (
  _namespace: string,
  _pageSize?: number,
): Promise<ConnectedNetwork[] | undefined> => undefined;
