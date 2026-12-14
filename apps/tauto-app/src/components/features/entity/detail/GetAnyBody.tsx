"use client";

import { useResourceView } from "@/contexts/ResourceViewContext";
import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Button, Divider, Drawer, Group, SegmentedControl, Text, Skeleton } from "@mantine/core";
import { HiOutlineClock, HiOutlineTable, HiOutlineViewGrid } from "react-icons/hi";

import { SingleEntityTable } from "@/components/ui/tables/Entity";
import ArrayCell from "@/components/ui/cells/Array";
import DefaultCell from "@/components/ui/cells/Default";
import MaskedCell from "@/components/ui/cells/Masked";
import NameCell from "@/components/ui/cells/Name";
import UrlCell from "@/components/ui/cells/UrlCell";
import PermissionsCell from "@/components/ui/cells/Permissions";
import { UpdatedAtCell, UpdatedByCell } from "@/components/ui/cells/Updated";
import { CreatedAtCell, CreatedByCell } from "@/components/ui/cells/Created";
import RedirectCell from "@/components/ui/cells/Redirect";
import StatusCell from "@/components/ui/cells/Status";
import BooleanCell from "@/components/ui/cells/Boolean";
import ExpiresAtCell from "@/components/ui/cells/ExpiresAt";
import IpAddressCell from "@/components/ui/cells/IpAddress";

import { useModalSize } from "@/components/ui/layout/Modal";
import VersionHistory from "../version-history/VersionHistory";

// Loaded on demand, from their own files and not the builder barrel: they pull
// in the graph library, which only inventories and plays need.
const InventoryVisualViewer = dynamic(
  () => import("@/components/features/canvas/builder/inventory/InventoryVisualViewer"),
  { ssr: false, loading: () => <Skeleton height={320} radius="md" /> },
);
const PlayVisualViewer = dynamic(
  () => import("@/components/features/canvas/builder/play/PlayVisualViewer"),
  { ssr: false, loading: () => <Skeleton height={320} radius="md" /> },
);

const YamlCodeCell = dynamic(() => import("@/components/ui/cells/YamlCode"), {
  ssr: false,
  loading: () => <Skeleton height={24} />,
});

type Props = {
  namespace: string;
  name: string;
  entityGroup: string;
  entity: Record<string, any>;
  subElementsEndpoints: Record<string, string>;
  childRelationKeys: string[];
};

export default function GetAnyBody({
  namespace,
  name,
  entityGroup,
  entity,
  subElementsEndpoints,
  childRelationKeys,
}: Props) {
  const { view: preferredView } = useResourceView();
  const supportsVisual = entityGroup === "inventories" || entityGroup === "plays";
  const [view, setView] = useState<"table" | "visual">(
    supportsVisual && preferredView === "visual" ? "visual" : "table"
  );
  const [historyOpened, setHistoryOpened] = useState(false);
  const modalSize = useModalSize();

  useEffect(() => {
    if (!modalSize) return;

    if ((entityGroup === "plays" || entityGroup === "inventories") && view === "visual") {
      modalSize.requestAtLeast("84vw");
      return;
    }

    modalSize.reset();
  }, [entityGroup, modalSize, view]);

  const entityForTable = useMemo(() => {
    if (entityGroup !== "plays") return entity;

    const resolveRelationValue = (...candidates: unknown[]): string | null => {
      for (const value of candidates) {
        if (typeof value === "string" && value.length > 0) return value;
        if (typeof value === "number") return String(value);
        if (Array.isArray(value) && value.length > 0) {
          const first = value[0] as unknown;
          if (typeof first === "string" && first.length > 0) return first;
          if (first && typeof first === "object") {
            const maybeName = (first as Record<string, unknown>).name;
            const maybeId = (first as Record<string, unknown>).id;
            if (typeof maybeName === "string" && maybeName.length > 0) return maybeName;
            if (typeof maybeId === "number") return String(maybeId);
            if (typeof maybeId === "string" && maybeId.length > 0) return maybeId;
          }
        }
        if (value && typeof value === "object") {
          const maybeName = (value as Record<string, unknown>).name;
          const maybeId = (value as Record<string, unknown>).id;
          if (typeof maybeName === "string" && maybeName.length > 0) return maybeName;
          if (typeof maybeId === "number") return String(maybeId);
          if (typeof maybeId === "string" && maybeId.length > 0) return maybeId;
        }
      }
      return null;
    };

    const inventory = resolveRelationValue(
      entity.inventory,
      entity.inventories,
      entity.inventory_id,
    );
    const project = resolveRelationValue(
      entity.project,
      entity.projects,
      entity.project_id,
    );

    const normalized: Record<string, any> = {
      id: entity.id ?? null,
      name: entity.name ?? "",
      description: entity.description ?? "",
      inventory,
      project,
      environment: entity.environment ?? "",
      verbosity: entity.verbosity ?? 0,
      check_mode: entity.check_mode ?? false,
      diff_mode: entity.diff_mode ?? false,
      tags: entity.tags ?? "",
      skip_tags: entity.skip_tags ?? "",
      limit: entity.limit ?? "",
      forks: entity.forks ?? 0,
      become: entity.become ?? false,
      connection_timeout: entity.connection_timeout ?? 0,
      // The questions by label: the full survey is in the play's edit form.
      survey: (entity.survey ?? []).map((q: { label?: string; variable?: string }) => q.label || q.variable),
      createdBy: entity.createdBy ?? "",
      createdAt: entity.createdAt ?? null,
      updatedBy: entity.updatedBy ?? "",
      updatedAt: entity.updatedAt ?? null,
    };

    for (const [key, value] of Object.entries(entity)) {
      if (!(key in normalized)) normalized[key] = value;
    }

    return normalized;
  }, [entity, entityGroup]);

  const cellsComponents = useMemo(
    () => ({
      default: DefaultCell,
      credential: RedirectCell,
      ip: IpAddressCell,
      hostname: IpAddressCell,
      url: UrlCell,
      status: StatusCell,
      environment: YamlCodeCell,
      endpoints: PermissionsCell,
      hosts: ArrayCell,
      inventory: RedirectCell,
      key: MaskedCell,
      name: NameCell,
      password: MaskedCell,
      play: RedirectCell,
      project: RedirectCell,
      roles: ArrayCell,
      root_password: MaskedCell,
      createdAt: CreatedAtCell,
      createdBy: CreatedByCell,
      updatedAt: UpdatedAtCell,
      updatedBy: UpdatedByCell,
      used: BooleanCell,
      runnedAt: UpdatedAtCell,
      expires_at: ExpiresAtCell,
      runs: ArrayCell,
      projects: ArrayCell,
      plays: ArrayCell,
    }),
    []
  );

  const table = (
    <SingleEntityTable
      entity={entityForTable}
      columns={["Parameter", "Value"]}
      cellsComponents={cellsComponents}
      subElementsEndpoints={subElementsEndpoints}
      childRelationKeys={childRelationKeys}
    />
  );

  const visual =
    entityGroup === "inventories" ? (
      <InventoryVisualViewer namespace={namespace} entity={entity} />
    ) : entityGroup === "plays" ? (
      <PlayVisualViewer namespace={namespace} name={name} entity={entity} />
    ) : null;

  return (
    <>
      <div className="sticky top-[var(--app-frame-top,0px)] z-30 flex justify-between items-center gap-3 px-3 py-2 rounded-lg border border-line bg-[color-mix(in_srgb,var(--bg-surface)_95%,transparent)] backdrop-blur mb-2">
        <Text size="xs" fw={500} c="dimmed" className="select-none">
          View mode
        </Text>

        <Group gap="xs" wrap="nowrap">
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            leftSection={<HiOutlineClock size={14} />}
            onClick={() => setHistoryOpened(true)}
          >
            Revision history
          </Button>

          {supportsVisual && (
            <>
              <Divider orientation="vertical" />
              <SegmentedControl
                size="xs"
                radius="md"
                value={view}
                onChange={(next) => setView(next as "table" | "visual")}
                data={[
                  {
                    value: "table",
                    label: (
                      <span className="inline-flex items-center gap-1.5">
                        <HiOutlineTable size={14} />
                        <span>Table</span>
                      </span>
                    ),
                  },
                  {
                    value: "visual",
                    label: (
                      <span className="inline-flex items-center gap-1.5">
                        <HiOutlineViewGrid size={14} />
                        <span>Visual</span>
                      </span>
                    ),
                  },
                ]}
              />
            </>
          )}
        </Group>
      </div>

      <div
        className="overflow-y-auto"
        style={{ maxHeight: 'clamp(300px, calc(100dvh - 400px), 750px)' }}
      >
        {supportsVisual && (
          <div style={{ display: view === "visual" ? "block" : "none" }}>
            {visual}
          </div>
        )}

        <div style={{ display: !supportsVisual || view === "table" ? "block" : "none" }}>
          {table}
        </div>
      </div>

      <Drawer
        opened={historyOpened}
        onClose={() => setHistoryOpened(false)}
        title="Revision history"
        position="right"
        size="lg"
        classNames={{ body: 'flex flex-col h-[calc(100%-60px)]' }}
      >
        <VersionHistory
          namespace={namespace}
          name={name}
          entityGroup={entityGroup}
          currentResource={entity}
          mode="manage"
        />
      </Drawer>
    </>
  );
}
