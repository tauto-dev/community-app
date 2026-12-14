"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Badge, Loader, Menu, Text } from "@mantine/core";
import { AccountMenu, AppearanceToggle, countLabel } from "@tauto/ui";
import {
  HiOutlineInbox,
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineOfficeBuilding,
} from "react-icons/hi";
import { ROUTES } from "@/config/constants";
import { getCookie } from "@/lib/auth/cookies.client";
import { useInvitations } from "@/contexts/InvitationContext";
import { useTheme } from "@/contexts/ThemeContext";
import Logout from "@/app/authentication/logout/action";
import { useEffect, useState } from "react";

/** Community has one workspace and no invitation inbox: those entries are left out. */
export default function UserMenu({ isCommunity = false }: { isCommunity?: boolean }) {
  const [username, setUsername] = useState<string>("");
  const { isDark, toggleColorScheme, isMounted } = useTheme();
  const { pendingInvitationsCount } = useInvitations();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const raw = getCookie("username") ?? "";
    // Remove surrounding quotes, decode URI-encoded characters (e.g., %20 → space), then trim
    const cleaned = raw.replace(/^['"]+|['"]+$/g, "").trim();
    try {
      setUsername(decodeURIComponent(cleaned));
    } catch {
      // Fallback if decoding fails (e.g., malformed encoding)
      setUsername(cleaned);
    }
  }, []);

  const displayName = username.trim() || "My account";

  const handleLogout = () => {
    startTransition(() => {
      Logout();
    });
  };

  const invitationBadge =
    pendingInvitationsCount > 0 ? (
      <Badge size="sm" variant="light" color="red">
        {countLabel(pendingInvitationsCount)}
      </Badge>
    ) : undefined;

  return (
    <AccountMenu
      name={displayName}
      count={pendingInvitationsCount}
      subtitle={
        pendingInvitationsCount > 0
          ? `${pendingInvitationsCount} pending invite${pendingInvitationsCount > 1 ? "s" : ""}`
          : "Account"
      }
    >
      <Menu.Label>Signed in</Menu.Label>
      <Menu.Item
        component={Link}
        href={ROUTES.ACCOUNT}
        leftSection={<HiOutlineUser size={16} />}
      >
        My account
      </Menu.Item>
      {!isCommunity && (
        <>
          <Menu.Item
            component={Link}
            href={ROUTES.INVITATIONS}
            leftSection={<HiOutlineInbox size={16} />}
            rightSection={invitationBadge}
            className={pendingInvitationsCount > 0 ? "animate-pulse" : undefined}
            aria-label={
              pendingInvitationsCount > 0
                ? `${pendingInvitationsCount} pending invitations`
                : "Invitations"
            }
          >
            My Invitations
          </Menu.Item>
          <Menu.Item
            component={Link}
            href={ROUTES.NAMESPACES}
            leftSection={<HiOutlineOfficeBuilding size={16} />}
          >
            My Workspaces
          </Menu.Item>
        </>
      )}

      <Menu.Divider />

      <Menu.Label>Appearance</Menu.Label>
      <AppearanceToggle isDark={isDark} isMounted={isMounted} onToggle={toggleColorScheme} />

      <Menu.Divider />

      <Menu.Item
        color="red"
        leftSection={<HiOutlineLogout size={16} />}
        onClick={handleLogout}
        disabled={isPending}
        closeMenuOnClick={false}
        rightSection={isPending ? <Loader size="xs" color="red" /> : null}
      >
        <Text fw={700} size="sm">
          {isPending ? "Signing out..." : "Sign out"}
        </Text>
      </Menu.Item>
    </AccountMenu>
  );
}
