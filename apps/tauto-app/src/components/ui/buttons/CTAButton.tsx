import Link from "next/link";
import { type ReactNode } from "react";
import { HashLink } from "@/components/ui/layout/HashLink";

interface CTAButtonProps {
  href: string;
  children: ReactNode;
  /** Visual variant */
  variant?: "primary" | "secondary" | "ghost";
  /** Optional trailing icon */
  icon?: ReactNode;
  className?: string;
  onClick?: () => void;
}

const ARROW_ICON = (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

// Landing-only button: lp-btn-* live in features/home/landing.css (--lp-* tokens).
const VARIANT_STYLES = {
  primary: "lp-btn-primary",
  secondary: "lp-btn-ghost",
  ghost: "lp-btn-ghost",
} as const;

/**
 * CTA button of the marketing landing (hero, nav, final CTA): lime primary
 * with base-coloured label, glass secondary.
 */
export default function CTAButton({
  href,
  children,
  variant = "primary",
  icon,
  className = "",
  onClick,
}: CTAButtonProps) {
  const classes = `lp-btn ${VARIANT_STYLES[variant]} ${className}`;
  // Marks lime CTAs so MarketingNav keeps one lime CTA per viewport.
  const ctaMark = variant === "primary" ? { "data-lp-cta": "" } : {};
  const content = (
    <>
      {children}
      {icon ?? (variant === "primary" ? ARROW_ICON : null)}
    </>
  );

  // Same-page anchors need HashLink: next/link intercepts the click and does a
  // same-route navigation, which never scrolls. See HashLink for the full story.
  if (href.startsWith("#")) {
    return (
      <HashLink href={href} onClick={onClick} className={classes} {...ctaMark}>
        {content}
      </HashLink>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={classes} {...ctaMark}>
      {content}
    </Link>
  );
}

export { ARROW_ICON };
