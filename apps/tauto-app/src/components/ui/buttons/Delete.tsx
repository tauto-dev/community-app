"use client";

import ConfirmRemove from "@/components/ui/modals/Delete";
import { Button } from "@mantine/core";
import { HiOutlineTrash } from "react-icons/hi";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteButton({
  entity_name,
  namespace,
  entity_group,
}: {
  entity_name: string,
  namespace: string,
  entity_group: string,
}) {
  const router = useRouter();
  const [opened, setOpened] = useState(false);

  return (
    <Button
      onClick={() => {
        if (opened) return;
        setOpened(true);
        ConfirmRemove(entity_name, namespace, entity_group, undefined,
          () => router.replace(`/core/${namespace}/${entity_group}`),
          () => setOpened(false),
        );
      }}
      disabled={opened}
      size="sm"
      variant="white"
      color="red"
      rightSection={<HiOutlineTrash size={16} />}
      className="shadow-md hover:shadow-lg transition-[box-shadow,filter] duration-200 hover:brightness-95"
    >
      Delete
    </Button>
  );
}
