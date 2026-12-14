import { ReactNode } from "react";
import { Logo } from "./Logo";

/** Literal classes so Tailwind keeps them. 'md' fits auth forms; '2xl' fits wider content (tables). */
const WIDTHS = { md: "max-w-md", "2xl": "max-w-2xl" } as const;

export function CenteredContainer({
  children,
  title,
  logoRedirectionPath = "/core",
  logoLabel = "Tauto home",
  logoSrc,
  width = "md",
}: {
  children: ReactNode;
  /** Page heading rendered as h1. Omit for interstitial states that supply their own heading. */
  title?: string;
  logoRedirectionPath?: string;
  logoLabel?: string;
  /** A customer's own logo, in place of the Tauto lockup. */
  logoSrc?: string;
  width?: keyof typeof WIDTHS;
}) {
  return (
    <div
      data-centered-page
      className="flex min-h-screen items-center justify-center px-6 py-12 bg-[var(--bg-page)] transition-colors"
    >
      <div
        className={`w-full ${WIDTHS[width]} bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-default)] animate-fade-up motion-reduce:animate-none`}
        style={{ boxShadow: 'rgb(var(--color-brand-500-rgb) / 0.08) 0 8px 32px, var(--shadow-md)' }}
      >
        <div className="p-6 space-y-6">
          <div className="flex justify-center">
            <Logo
              variant="lockup"
              src={logoSrc}
              href={logoRedirectionPath}
              height={logoSrc ? 48 : 36}
              priority
              ariaLabel={logoLabel}
            />
          </div>
          {title && (
            <h1 className="text-2xl font-bold text-center text-[var(--text-primary)]">
              {title}
            </h1>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
