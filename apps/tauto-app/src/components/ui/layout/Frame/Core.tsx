"use client";

import { Transition } from "@mantine/core";
import { AppFrame, type FrameNavItem } from "@tauto/ui";
import { ReactNode } from "react";
import NamespaceSelector from "@/components/ui/layout/NamespaceSelector";
import UserMenu from "@/components/ui/layout/Frame/UserMenu";
import SessionExpiredBanner, { SESSION_BANNER_HEIGHT } from "@/components/ui/layout/Frame/SessionExpiredBanner";
import { BillingNoticeBanner, Footer } from "@/edition/chrome";
import { useSessionExpiryWatcher } from "@/hooks/useSessionExpiryWatcher";
import type { BillingNotice } from '@/edition';
import { workspaceBrandLogo, type Branding, type BrandLogo } from "@/lib/branding";

interface AppLayoutProps {
  children: ReactNode;
  variant?: "full" | "minimal";
  namespace?: string;
  namespaces?: any[];
  navigationItems?: FrameNavItem[];
  bottomNavigationItems?: FrameNavItem[];
  /** Billing state needing attention, from the namespace layout. */
  billingNotice?: BillingNotice | null;
  /** Community edition: hides the namespace selector. */
  isCommunity?: boolean;
  /** Workspace display name + logo; the slug shows when absent. */
  branding?: Branding | null;
  /** Logo outside a workspace; inside one, `branding` decides. */
  brandLogo?: BrandLogo;
}

/**
 * One banner slot, strict precedence: a dead session outranks a billing
 * warning, and the green "restored" confirmation owns the bar for its full
 * 3 s before billing takes over. Rendering these as sibling conditionals
 * would stack two 40px bars into a 40px box — and the `restored` banner
 * stays mounted through its 150ms exit transition, so a plain `!restored`
 * guard would still overlap during the hand-off. Null when there is none:
 * AppFrame makes room for a banner only when it gets one.
 */
function frameBanner({
  expired,
  restored,
  billingNotice,
  namespace,
}: {
  expired: boolean;
  restored: boolean;
  billingNotice: BillingNotice | null;
  namespace?: string;
}) {
  if (expired) return <SessionExpiredBanner />;
  if (restored) {
    return (
      <Transition mounted transition="fade" duration={200} exitDuration={150}>
        {(styles) => (
          <div style={styles}>
            <SessionExpiredBanner variant="restored" />
          </div>
        )}
      </Transition>
    );
  }
  if (billingNotice && namespace) return <BillingNoticeBanner notice={billingNotice} namespace={namespace} />;
  return null;
}

/** The workspace's name in the header. On a phone a logo already names it, and there is no room for both. */
function WorkspaceName({ namespace, branding }: { namespace: string; branding: Branding | null }) {
  const hideOnPhone = branding?.hasLogo ? "hidden sm:block" : "";
  return (
    <span className={`max-w-[110px] truncate text-sm font-semibold sm:max-w-[220px] ${hideOnPhone}`}>
      {branding?.displayName || namespace}
    </span>
  );
}

/** Community has no legal pages or billing: copyright and the licence only. */
function CommunityFooter() {
  return (
    <div className="h-full flex items-center px-4">
      <p className="text-xs text-[var(--text-muted)]">
        &copy; {new Date().getFullYear()} Tauto &middot; Community edition (AGPL v3)
      </p>
    </div>
  );
}

// Stable default: a fresh [] each render would defeat memoised children.
const NONE: never[] = [];

/** The customer app's frame: the shared AppFrame plus its banners and namespace selector. */
export default function Core({
  children,
  variant = "full",
  namespace,
  namespaces,
  navigationItems = NONE,
  bottomNavigationItems = NONE,
  billingNotice = null,
  isCommunity = false,
  branding = null,
  brandLogo,
}: AppLayoutProps) {
  const { expired, restored } = useSessionExpiryWatcher();

  const banner = frameBanner({ expired, restored, billingNotice, namespace });

  const full = variant === "full";

  return (
    <AppFrame
      navigationItems={full ? navigationItems : []}
      bottomNavigationItems={bottomNavigationItems}
      logoHref="/core"
      {...(namespace ? workspaceBrandLogo(namespace, branding) : brandLogo)}
      headerStart={full && namespace ? <WorkspaceName namespace={namespace} branding={branding} /> : undefined}
      headerEnd={<UserMenu isCommunity={isCommunity} />}
      banner={banner}
      bannerHeight={SESSION_BANNER_HEIGHT}
      topBar={
        full && namespace && !isCommunity ? (
          <NamespaceSelector namespaces={namespaces ?? []} currentNamespace={namespace} />
        ) : undefined
      }
      footer={isCommunity ? <CommunityFooter /> : <Footer variant="app" />}
    >
      {children}
    </AppFrame>
  );
}
