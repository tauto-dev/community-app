/// <reference types="next/image-types/global" />
import Image from "next/image";
import Link from "next/link";

import { BrandImage } from "./BrandImage";

// Imported, not served from public/: the logo works in every app that uses
// this package. Next turns these into { src, width, height } (typed by the
// reference above, also when an app's next-env.d.ts is not generated yet);
// Vite (tests) into a URL string.
import lockupDark from "../assets/tauto-lockup-dark.svg";
import lockupLight from "../assets/tauto-lockup-light.svg";
import markDark from "../assets/tauto-mark-dark.svg";
import markLight from "../assets/tauto-mark-light.svg";

type LogoVariant = "mark" | "lockup";
const url = (asset: string | { src: string }) => (typeof asset === "string" ? asset : asset.src);

const ASSETS: Record<LogoVariant, { light: string; dark: string; ratio: number }> = {
  mark: { light: url(markLight), dark: url(markDark), ratio: 1 },
  lockup: { light: url(lockupLight), dark: url(lockupDark), ratio: 186.9 / 62 },
};

interface LogoProps {
  /** Icon-only mark, or icon + "Tauto" wordmark lockup. */
  variant?: LogoVariant;
  /** Rendered height in px; width is derived from the variant's fixed aspect ratio. */
  height: number;
  /** A customer's own logo, shown in place of the Tauto one: same height, its own ratio. */
  src?: string;
  /** Wraps the logo in a Next Link when provided. */
  href?: string;
  className?: string;
  /** Eager-load for above-the-fold placements (nav, header, auth cards). */
  priority?: boolean;
  ariaLabel?: string;
}

export function Logo({
  variant = "lockup",
  height,
  src,
  href,
  className,
  priority = false,
  ariaLabel = "Tauto",
}: LogoProps) {
  const { light, dark, ratio } = ASSETS[variant];
  const width = Math.round(height * ratio);

  const image = src ? (
    <BrandImage src={src} alt={ariaLabel} height={height} className={className} />
  ) : (
    <span
      className={`relative inline-block shrink-0${className ? ` ${className}` : ""}`}
      style={{ width, height }}
    >
      <Image
        src={light}
        alt={ariaLabel}
        width={width}
        height={height}
        priority={priority}
        unoptimized
        className="absolute inset-0 h-full w-full transition-opacity duration-300 ease-out motion-reduce:transition-none dark:opacity-0"
      />
      <Image
        src={dark}
        alt=""
        aria-hidden="true"
        width={width}
        height={height}
        priority={priority}
        unoptimized
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none dark:opacity-100"
      />
    </span>
  );

  if (!href) {
    return image;
  }

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className="inline-flex items-center no-underline transition-transform duration-200 ease-out hover:scale-105 hover:drop-shadow-[0_0_8px_rgb(var(--color-brand-600-rgb)/0.5)] motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      {image}
    </Link>
  );
}
