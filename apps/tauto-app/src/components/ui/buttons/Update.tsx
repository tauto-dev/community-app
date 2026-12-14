'use client';

import { Button } from "@mantine/core";
import { HiOutlinePencil } from "react-icons/hi";
import Link from "next/link";
import React from "react";

export default function UpdateButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      component={Link}
      href={href}
      // Plain push, not replace: `replace` into an intercepted route is a
      // known Next.js App Router limitation (can skip opening the modal
      // entirely). A post-rename 404 on back() is handled downstream instead
      // — see `renamedTo` + `forceRedirect` in useFormNotification/useSuccessNavigation.
      size="sm"
      variant="white"
      color="violet"
      rightSection={<HiOutlinePencil size={16} />}
      className="shadow-md hover:shadow-lg transition-[box-shadow,filter] duration-200 hover:brightness-95"
    >
      {children}
    </Button>
  );
}
