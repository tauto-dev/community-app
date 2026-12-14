interface SectionHeaderProps {
  /** Small uppercase label above the heading */
  label: string;
  /** Main heading text */
  title: string;
  /** Optional description paragraph */
  description?: string;
  /** Alignment — center for showcase sections, left for feature grids */
  align?: "left" | "center";
  /** Additional className for the wrapper */
  className?: string;
}

/**
 * Consistent section header for marketing pages.
 * Scroll reveal: data-reveal="title" (landing ScrollReveals); a server component.
 */
export default function SectionHeader({
label,
title,
description,
align = "left",
className = "",
}: SectionHeaderProps) {
const centered = align === "center";
const alignClass = centered ? "mx-auto text-center" : "";
const labelRowClass = centered ? "justify-center" : "";
const descriptionClass = centered ? "mx-auto" : "";

return (
  <div data-reveal="title" className={`lp-scrim max-w-[46rem] ${alignClass} ${className}`}>
      <div className={`flex items-center gap-3 ${labelRowClass}`}>
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--lp-lime)]" />
        <p className="lp-label">{label}</p>
      </div>
      <h2
        className={`lp-display mt-5 max-w-[20ch] text-3xl font-semibold leading-[1.05] sm:text-4xl lg:text-[3rem] ${centered ? "mx-auto" : ""}`}
      >
        {title}
      </h2>
      {description && (
        <p className={`lp-body mt-5 text-base ${descriptionClass}`}>
          {description}
        </p>
      )}
    </div>
  );
}
