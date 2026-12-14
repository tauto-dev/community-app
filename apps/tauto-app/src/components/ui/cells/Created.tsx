"use client";

import { HiOutlineCalendar } from "react-icons/hi";
import { DateCell, UserCell } from "@/components/ui/data-display/DateCell";

function CreatedAtCell({ value }: { value: string }) {
  return (
    <DateCell
      value={value}
      icon={<HiOutlineCalendar size={12} />}
      color="violet"
      emptyLabel="Not set"
    />
  );
}

function ShortCreatedAtCell({ value }: { value: string }) {
  return (
    <DateCell
      value={value}
      icon={<HiOutlineCalendar size={12} />}
      color="violet"
      emptyLabel="Not set"
    />
  );
}

function CreatedByCell({ value }: { value: string }) {
  return <UserCell value={value} color="violet" emptyLabel="Not set" />;
}

export { CreatedAtCell, CreatedByCell, ShortCreatedAtCell };