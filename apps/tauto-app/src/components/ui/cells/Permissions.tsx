"use client";

import { Text } from "@mantine/core";
import PermissionMatrix from "@/components/ui/forms/PermissionMatrix";
import { PermissionsMap } from "@/components/ui/forms/permissions/types";

export default function PermissionsCell({ value }: { value: any }) {
  const map: PermissionsMap = value as PermissionsMap;

  if (!map || Object.keys(map).length === 0) {
    return (
      <Text size="sm" c="dimmed" fs="italic">
        No permissions set
      </Text>
    );
  }

  const endpoints = Object.keys(map).sort();

  // No wrapping card — PermissionMatrix already renders its own bordered,
  // rounded container. An outer Paper here (as before) double-nested that
  // rounding, which is exactly what produced the corner artifact: two
  // separate rounded boxes with mismatched radii sitting one inside the
  // other. Sibling cell renderers (DefaultCell, etc.) don't wrap their
  // content in a card either — rendering PermissionMatrix directly also
  // keeps this identical to how the update/create form renders it.
  return (
    <PermissionMatrix
      endpoints={endpoints}
      value={map}
      onChange={() => {}}
      disabled
      hideControls
      displayNames={{ namespace_users: "users" }}
    />
  );
}
