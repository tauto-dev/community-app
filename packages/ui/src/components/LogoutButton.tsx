"use client";

import { Button } from "@mantine/core";
import { HiOutlineLogout } from "react-icons/hi";
import { useTransition } from "react";

export interface LogoutButtonProps {
  /** The app's sign-out (a Server Action that ends the session and redirects). */
  onLogout: () => unknown;
  variant?: "filled" | "outline" | "subtle" | "light" | "default";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export function LogoutButton({ onLogout, variant = "subtle", size = "sm" }: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(() => {
      onLogout();
    });
  };

  return (
    <Button
      onClick={handleLogout}
      variant={variant === "filled" ? "gradient" : variant}
      gradient={variant === "filled" ? { from: "red", to: "pink", deg: 45 } : undefined}
      size={size}
      leftSection={<HiOutlineLogout size="1rem" />}
      loading={isPending}
      disabled={isPending}
      color="red"
      className={variant === "filled" ? "shadow-lg hover:shadow-2xl transition-[box-shadow,filter] duration-200 hover:brightness-90" : "transition-[filter] duration-200 hover:brightness-90"}
    >
      {isPending ? "Signing out..." : "Logout"}
    </Button>
  );
}
