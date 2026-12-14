"use client";

import { Text, Tooltip } from "@mantine/core";
import { useState } from "react";
import RightTableDrawer from "@/components/ui/drawers/RightTableDrawer";
import Link from "next/link";
import { HiOutlineCollection, HiOutlineExternalLink } from "react-icons/hi";

export default function ArrayCell({
  value,
  subElementsEndpoint,
}: {
  value: string[];
  subElementsEndpoint: string;
}) {
  const [drawerOpened, setDrawerOpened] = useState(false);

  const isArrayWithMultipleElements = Array.isArray(value) && value.length > 1;
  const displayText = isArrayWithMultipleElements
    ? `${value.length} items`
    : value[0] || "Not set";
  const isEmpty = !value || value.length === 0 || !value[0];

  if (isEmpty) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        Not set
      </Text>
    );
  }

  if (isArrayWithMultipleElements) {
    return (
      <>
        <Tooltip
          label={`View ${value.length} items`}
          withArrow
          position="top"
          transitionProps={{ transition: "pop", duration: 200 }}
        >
          <button
            type="button"
            onClick={() => setDrawerOpened(true)}
            className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-100 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 hover:bg-brand-200 dark:hover:bg-brand-500/35 hover:border-brand-400 dark:hover:border-brand-400/60 transition-colors duration-150 cursor-pointer"
          >
            <HiOutlineCollection size={13} className="text-brand-500 dark:text-brand-400 flex-shrink-0" />
            <span className="text-sm text-brand-800 dark:text-brand-200 group-hover:text-brand-950 dark:group-hover:text-brand-50 transition-colors">
              {displayText}
            </span>
          </button>
        </Tooltip>
        <RightTableDrawer
          drawerOpened={drawerOpened}
          setDrawerOpened={setDrawerOpened}
          drawerData={value}
          dataEndpoint={subElementsEndpoint}
        />
      </>
    );
  }

  return (
    <Tooltip
      label={`Go to ${displayText}`}
      withArrow
      position="top"
      transitionProps={{ transition: "pop", duration: 200 }}
    >
      <Link
        href={`${subElementsEndpoint.replace(/\/$/, '')}/${displayText}`}
        className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-100 dark:bg-brand-500/20 border border-brand-200 dark:border-brand-500/30 hover:bg-brand-200 dark:hover:bg-brand-500/35 hover:border-brand-400 dark:hover:border-brand-400/60 transition-colors duration-150 no-underline"
      >
        <span className="text-sm text-brand-800 dark:text-brand-200 group-hover:text-brand-950 dark:group-hover:text-brand-50 transition-colors">
          {displayText}
        </span>
        <HiOutlineExternalLink
          size={13}
          className="text-brand-500 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex-shrink-0"
        />
      </Link>
    </Tooltip>
  );
}
