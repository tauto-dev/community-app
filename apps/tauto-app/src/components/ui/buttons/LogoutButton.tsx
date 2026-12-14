"use client";

// Shared with the admin console through the design system (packages/ui).
import { LogoutButton as SharedLogoutButton, type LogoutButtonProps } from "@tauto/ui";
import Logout from "@/app/authentication/logout/action";

export default function LogoutButton(props: Omit<LogoutButtonProps, "onLogout">) {
  return <SharedLogoutButton onLogout={Logout} {...props} />;
}
