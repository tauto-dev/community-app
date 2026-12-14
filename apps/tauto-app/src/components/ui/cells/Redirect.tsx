"use client";

import Link from "next/link";
import { Text, Tooltip } from "@mantine/core";
import { HiOutlineExternalLink } from "react-icons/hi";

export default function RedirectCell({
  value,
  subElementsEndpoint,
}: {
  value: string;
  subElementsEndpoint: string;
}) {
  if (!value) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Not set
      </Text>
    );
  }

  const href = `${subElementsEndpoint.replace(/\/$/, '')}/${encodeURIComponent(value)}`;

  return (
    <Tooltip
      label={`Go to ${value}`}
      withArrow
      position="top"
      transitionProps={{ transition: "pop", duration: 200 }}
    >
      <Link
        href={href}
        className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-100 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 hover:bg-brand-200 dark:hover:bg-brand-500/35 hover:border-brand-400 dark:hover:border-brand-400/60 transition-colors duration-150 no-underline"
      >
        <span className="text-sm text-brand-800 dark:text-brand-200 group-hover:text-brand-950 dark:group-hover:text-brand-50 transition-colors">
          {value}
        </span>
        <HiOutlineExternalLink
          size={13}
          className="text-brand-500 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0"
        />
      </Link>
    </Tooltip>
  );
}
