"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Text, UnstyledButton, useComputedColorScheme } from "@mantine/core";
import type { IconType } from "react-icons";

const NAV_ITEM_BASE: React.CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: 10,
  paddingLeft: 16,
  paddingRight: 8,
  paddingTop: 7,
  paddingBottom: 7,
  textAlign: "left",
  transition: "color 180ms ease, background-color 180ms ease",
};

// ── Section definitions ──────────────────────────────────────────

export interface SectionDef {
  id: string;
  label: string;
  icon: IconType;
  /** Destructive sections render in red rather than the brand accent. */
  tone?: "danger";
}


// ── Palette ──────────────────────────────────────────────────────

interface NavPalette {
  active: string;
  accent: string;
  inactive: string;
  rail: string;
  danger: string;
  dangerAccent: string;
  dangerInactive: string;
}

/** Resolve every nav colour for the current colour scheme in one place. */
function navPalette(isDark: boolean): NavPalette {
  return isDark
    ? {
        active: "var(--mantine-primary-color-3)",
        accent: "var(--mantine-primary-color-4)",
        inactive: "var(--mantine-color-gray-5)",
        rail: "var(--mantine-color-dark-4)",
        danger: "var(--mantine-color-red-4)",
        dangerAccent: "var(--mantine-color-red-5)",
        dangerInactive: "var(--mantine-color-red-7)",
      }
    : {
        active: "var(--mantine-primary-color-7)",
        accent: "var(--mantine-primary-color-5)",
        inactive: "var(--mantine-color-gray-6)",
        rail: "var(--mantine-color-gray-2)",
        danger: "var(--mantine-color-red-7)",
        dangerAccent: "var(--mantine-color-red-6)",
        dangerInactive: "var(--mantine-color-red-4)",
      };
}

// ── Nav item ─────────────────────────────────────────────────────

function NavItem({
  section,
  isActive,
  palette,
  onClick,
}: {
  section: SectionDef;
  isActive: boolean;
  palette: NavPalette;
  onClick: () => void;
}) {
  const Icon = section.icon;
  const isDanger = section.tone === "danger";
  // Destructive sections keep the red register even when inactive.
  const itemColor = isDanger
    ? isActive
      ? palette.danger
      : palette.dangerInactive
    : isActive
      ? palette.active
      : palette.inactive;
  const itemAccent = isDanger ? palette.dangerAccent : palette.accent;

  return (
    <UnstyledButton
      onClick={onClick}
      className={isDanger ? "ws-nav-item ws-nav-item-danger" : "ws-nav-item"}
      style={{ ...NAV_ITEM_BASE, color: itemColor }}
    >
      {/* Active / hover indicator bar */}
      <div
        className="ws-nav-bar"
        style={{
          position: "absolute",
          left: 0,
          top: 4,
          bottom: 4,
          width: 3,
          borderRadius: 4,
          backgroundColor: isActive ? itemAccent : "transparent",
        }}
      />
      <Icon size={15} style={{ flexShrink: 0, color: isActive ? itemAccent : undefined }} />
      <Text size="sm" fw={isActive ? 600 : 400} lineClamp={1}>
        {section.label}
      </Text>
    </UnstyledButton>
  );
}

// ── Component ────────────────────────────────────────────────────

interface Props {
  sections: SectionDef[];
}

/**
 * Sticky sub-nav for a page of stacked sections (`id`s in the page): follows
 * the scroll of the frame's main area, opens a folded section on click.
 */
export function SectionNav({ sections }: Props) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "");
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isScrollingRef = useRef(false);
  const colorScheme = useComputedColorScheme("light");
  const isDark = colorScheme === "dark";
  const palette = navPalette(isDark);

  // Track which sections actually exist in the DOM
  const [visibleSections, setVisibleSections] = useState<SectionDef[]>([]);

  useEffect(() => {
    const existing = sections.filter((s) => document.getElementById(s.id));
    setVisibleSections(existing);
  }, [sections]);

  // IntersectionObserver to track active section
  useEffect(() => {
    if (visibleSections.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (isScrollingRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        // The window scrolls (AppFrame); the band skips the fixed header area.
        rootMargin: "-10% 0px -80% 0px",
        threshold: 0,
      }
    );

    for (const s of visibleSections) {
      const el = document.getElementById(s.id);
      if (el) observerRef.current.observe(el);
    }

    return () => observerRef.current?.disconnect();
  }, [visibleSections]);

  const handleClick = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    // Expand the section first (no-op if already open)
    el.dispatchEvent(new CustomEvent('expand-section', { bubbles: false }));

    isScrollingRef.current = true;
    setActiveId(id);

    // Small delay so the Collapse animation has started before we scroll
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Re-enable observer after scroll settles
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 800);
  }, []);

  if (visibleSections.length <= 1) return null;

  return (
    <Box
      component="nav"
      className="hidden lg:block self-start"
      style={{ width: 175, flexShrink: 0, paddingRight: 4, position: "sticky", top: "calc(var(--app-frame-top, 0px) + 16px)" }}
      aria-label="Page sections"
    >
      <style>{`
        .ws-nav-item {
          border-radius: 6px;
          transition: color 180ms ease, background-color 180ms ease;
        }
        .ws-nav-item:hover {
          background-color: ${isDark ? "var(--bg-surface-2)" : "var(--bg-hover)"};
          color: ${isDark ? "var(--mantine-primary-color-3)" : "var(--mantine-primary-color-6)"} !important;
        }
        .ws-nav-item:hover .ws-nav-bar {
          background-color: ${isDark ? "var(--mantine-primary-color-6)" : "var(--mantine-primary-color-3)"};
        }
        .ws-nav-item:active {
          background-color: ${isDark ? "var(--border-default)" : "var(--color-brand-100)"};
        }
        /* Overrides the brand hover above — a destructive item must never flash
           the brand accent on hover. */
        .ws-nav-item-danger:hover {
          background-color: ${isDark ? "var(--mantine-color-red-9)" : "var(--mantine-color-red-0)"};
          color: ${palette.danger} !important;
        }
        .ws-nav-item-danger:hover .ws-nav-bar {
          background-color: ${palette.dangerAccent};
        }
        .ws-nav-item-danger:active {
          background-color: ${isDark ? "var(--mantine-color-red-8)" : "var(--mantine-color-red-1)"};
        }
        .ws-nav-bar {
          transition: background-color 180ms ease;
        }
      `}</style>
      <div style={{ position: "relative", display: "flex" }}>
        {/* Continuous rail line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 4,
            bottom: 4,
            width: 3,
            borderRadius: 4,
            backgroundColor: palette.rail,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          {visibleSections.map((section) => (
            <NavItem
              key={section.id}
              section={section}
              isActive={activeId === section.id}
              palette={palette}
              onClick={() => handleClick(section.id)}
            />
          ))}
        </div>
      </div>
    </Box>
  );
}
