/**
 * Community edition of `./chrome`: no cookie notice, footer or billing chrome.
 * Copied over `chrome.ts` in the community export.
 */
import type { ReactNode } from 'react';
import type { FrameNavItem } from '@tauto/ui';
import type { BillingNotice } from './types';

const none = (): ReactNode => null;

export const CookieNotice = none;
export const Footer = (_: { variant?: 'marketing' | 'app' }): ReactNode => null;
export const BillingNoticeBanner = (_: { notice: BillingNotice; namespace: string }): ReactNode => null;
export const billingNavItems = (_namespace: string): FrameNavItem[] => [];
