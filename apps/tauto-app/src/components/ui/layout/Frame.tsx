"use client";

import { ReactNode } from "react";
import { useNamespaces } from "@/contexts/NamespaceContext";
import {
  HiOutlineLockClosed,
  HiOutlineServer,
  HiOutlineCollection,
  HiOutlineFastForward,
  HiOutlineDocumentDownload,
  HiOutlineTerminal,
  HiOutlineOfficeBuilding,
  HiOutlineCog,
  HiOutlineUsers,
  HiOutlineGlobeAlt,
  HiOutlineWifi,
  HiOutlineChartBar,
  HiOutlineShare,
} from "react-icons/hi";
import Core from "@/components/ui/layout/Frame/Core";
import { billingNavItems } from "@/edition/chrome";
import type { BillingNotice } from '@/edition';
import type { Branding } from '@/lib/branding';

interface SidebarProps {
  children: ReactNode;
  namespace: string;
  /** Whether the billing feature is enabled (from GET /api/v1/config). */
  billingEnabled?: boolean;
  /** Billing state needing attention; null when nothing to say. */
  billingNotice?: BillingNotice | null;
  /** Community edition: single workspace, so no namespace selector. */
  isCommunity?: boolean;
  branding?: Branding | null;
}

export default function Frame({
  children,
  namespace,
  billingEnabled = false,
  billingNotice = null,
  isCommunity = false,
  branding = null,
}: SidebarProps) {
  const { namespaces } = useNamespaces();

  // All navigation items are always visible — access is enforced by the page
  // itself (which renders a ForbiddenResource panel on 403).
  // Never hide items based on permissions: users must be able to navigate to
  // any resource to discover what permissions they need.
  const navigationItems = [
    {
      icon: HiOutlineGlobeAlt,
      label: "Overview",
      link: `/core/${namespace}/overview`,
    },
    {
      icon: HiOutlineLockClosed,
      label: "Credentials",
      link: `/core/${namespace}/credentials`,
    },
    // Connected networks (VPN sidecars) are SaaS-only.
    ...(isCommunity
      ? []
      : [
          {
            icon: HiOutlineWifi,
            label: "Networks",
            link: `/core/${namespace}/connected-networks`,
          },
        ]),
    {
      icon: HiOutlineOfficeBuilding,
      label: "Assets",
      subItems: [
        {
          icon: HiOutlineCollection,
          label: "Inventories",
          link: `/core/${namespace}/inventories`,
        },
        {
          icon: HiOutlineServer,
          label: "Hosts",
          link: `/core/${namespace}/hosts`,
        },
      ],
    },
    {
      icon: HiOutlineFastForward,
      label: "Plays",
      link: `/core/${namespace}/plays`,
    },
    {
      icon: HiOutlineShare,
      label: "Workflows",
      link: `/core/${namespace}/workflows`,
    },
    {
      icon: HiOutlineDocumentDownload,
      label: "Projects",
      link: `/core/${namespace}/projects`,
    },
    {
      icon: HiOutlineTerminal,
      label: "Runs",
      link: `/core/${namespace}/runs`,
    },
    {
      icon: HiOutlineChartBar,
      label: "Analytics",
      link: `/core/${namespace}/analytics`,
    },
  ];

  const bottomNavigationItems = [
    {
      icon: HiOutlineCog,
      label: "Settings",
      subItems: [
        {
          icon: HiOutlineUsers,
          label: "Workspace",
          link: `/core/${namespace}/workspace`,
        },
        ...(billingEnabled ? billingNavItems(namespace) : []),
      ],
    },
  ];

  return (
    <Core
      variant="full"
      namespace={namespace}
      namespaces={namespaces}
      navigationItems={navigationItems}
      bottomNavigationItems={bottomNavigationItems}
      billingNotice={billingNotice}
      isCommunity={isCommunity}
      branding={branding}
    >
      {children}
    </Core>
  );
}

