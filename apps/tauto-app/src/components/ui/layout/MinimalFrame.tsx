"use client";

import Core from "@/components/ui/layout/Frame/Core";
import type { BrandLogo } from "@/lib/branding";
import { HiOutlineCog, HiOutlineUser } from "react-icons/hi";

interface FrameProps {
  children: React.ReactNode;
  /** Community: the instance's own logo (`instanceBrandLogo`). */
  brandLogo?: BrandLogo;
}

const BOTTOM_NAVIGATION_ITEMS = [
  {
    icon: HiOutlineCog,
    label: "Settings",
    subItems: [
      {
        icon: HiOutlineUser,
        label: "My account",
        link: "/core/account",
      },
    ],
  },
];

export default function MinimalFrame({ children, brandLogo }: FrameProps) {
  return (
    <Core variant="minimal" brandLogo={brandLogo} bottomNavigationItems={BOTTOM_NAVIGATION_ITEMS}>
      {children}
    </Core>
  );
}
