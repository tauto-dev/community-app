import { tenantApi } from '@/lib/api/fetcher';
import { notFound } from 'next/navigation';
import { ForbiddenError, NotFoundError } from '@/lib/api/errors';
import ResourceHeader from "./ResourceHeader";
import ResourceActions from "./ResourceActions";
import { Stack } from "@mantine/core";
import { BaseEntity, SurveyQuestion } from '@/types';
import { TENANT_API_ENDPOINTS, ROUTES } from '@/config/constants';
import GetAnyBody from "./GetAnyBody";
import HostSystemCard from "@/components/features/entity/host/HostSystemCard";
import HostFactHistory from "@/components/features/entity/host/HostFactHistory";
import SchedulesCard from "@/components/features/schedules/SchedulesCard";
import TriggersCard from "@/components/features/triggers/TriggersCard";
import InventorySourceCard from "@/components/features/entity/inventory/InventorySourceCard";
import EntityUpdateModal from "@/components/features/entity/modals/EntityUpdateModal";
import ForbiddenResource from "@/components/ui/feedback/ForbiddenResource";


interface Props {
  namespace: string;
  name: string;
  entityGroup: string;
  isActionable?: boolean;
  /** Renders the update form as a modal over the detail page (`?edit=1`). */
  edit?: boolean;
}

// "Editable references" are relationship-looking fields that the user is expected
// to update on the resource (e.g. inventories.hosts). Everything else that comes
// back as an array is treated as a child/backref relationship (e.g. inventories.plays).
const EDITABLE_REFERENCE_KEYS_BY_ENTITY_GROUP: Record<string, string[]> = {
  inventories: ["hosts"],
  hosts: ["credential"],
  projects: ["credential"],
  plays: ["project", "inventory"],
  users: ["roles"],
  // defaults
  credentials: [],
  roles: [],
  runs: [],
  invitations: [],
  namespaces: [],
};

const FORBIDDEN = Symbol("forbidden");

/** The resource, or FORBIDDEN; a missing one is the 404 page. */
async function loadEntity<T extends BaseEntity>(endpoint: string): Promise<T | typeof FORBIDDEN> {
  try {
    const raw = (await tenantApi.get<T>(endpoint, { throwOnForbidden: true })).res;
    return Array.isArray(raw) ? ((raw[0] as T) ?? ({} as T)) : (raw ?? ({} as T));
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    if (error instanceof ForbiddenError) return FORBIDDEN;
    throw error;
  }
}

/** Where each reference field links to. */
function referenceLinks(namespace: string): Record<string, string> {
  return {
    // singular (editable reference fields)
    credential: ROUTES.entityGet(namespace, "credentials", ""),
    hosts: ROUTES.entityGet(namespace, "hosts", ""),
    inventory: ROUTES.entityGet(namespace, "inventories", ""),
    play: ROUTES.entityGet(namespace, "plays", ""),
    project: ROUTES.entityGet(namespace, "projects", ""),
    roles: ROUTES.entityGet(namespace, "roles", ""),
    // plural (child / back-reference arrays)
    plays: ROUTES.entityGet(namespace, "plays", ""),
    inventories: ROUTES.entityGet(namespace, "inventories", ""),
    credentials: ROUTES.entityGet(namespace, "credentials", ""),
    projects: ROUTES.entityGet(namespace, "projects", ""),
    users: ROUTES.entityGet(namespace, "users", ""),
  };
}

/**
 * A child relation is a list of names (ArrayCell links each one). A list of
 * objects, like a play's survey, is a value: as a link it crashed the page.
 */
function childRelations(entity: object, entityGroup: string) {
  const editableReferenceKeys = new Set(EDITABLE_REFERENCE_KEYS_BY_ENTITY_GROUP[entityGroup] ?? []);
  return Object.entries(entity).flatMap(([key, value]) =>
    Array.isArray(value) && !editableReferenceKeys.has(key) && value.every((item) => typeof item !== "object")
      ? [key]
      : [],
  );
}

/** The cards one kind of resource adds below its fields. */
function ResourceCards({
  namespace,
  entityGroup,
  name,
  extra,
}: {
  namespace: string;
  entityGroup: string;
  name: string;
  extra: { locked_launch_options?: string[]; survey?: SurveyQuestion[]; callback_enabled?: boolean };
}) {
  if (entityGroup === "hosts") {
    return (
      <>
        <HostSystemCard namespace={namespace} name={name} />
        <HostFactHistory namespace={namespace} name={name} />
      </>
    );
  }
  if (entityGroup === "plays") {
    return (
      <>
        <SchedulesCard
          namespace={namespace}
          target={{ play: name }}
          lockedLaunchOptions={extra.locked_launch_options}
          survey={extra.survey}
        />
        <TriggersCard namespace={namespace} target={{ play: name }} callbackEnabled={extra.callback_enabled} />
      </>
    );
  }
  if (entityGroup === "inventories") return <InventorySourceCard namespace={namespace} name={name} />;
  return null;
}

export default async function GetAny<T extends BaseEntity>({
  namespace,
  name,
  entityGroup,
  isActionable = true,
  edit = false,
}: Props) {
  const endpoint = TENANT_API_ENDPOINTS.entity(entityGroup, namespace, name);

  const loaded = await loadEntity<T>(endpoint);
  if (loaded === FORBIDDEN) {
    return <ForbiddenResource resource={entityGroup} namespace={namespace} requiredPermission={`${entityGroup}:r`} />;
  }
  const entity = loaded;
  const resourceName = entity.name || name;
  const extra = entity as { locked_launch_options?: string[]; survey?: SurveyQuestion[]; callback_enabled?: boolean };
  const showRunButton = entityGroup === "plays";
  const entityDisplayName =
    entityGroup.charAt(0).toUpperCase() + entityGroup.slice(1, -1);

  const subElementsEndpoints = referenceLinks(namespace);
  const childRelationKeys = childRelations(entity, entityGroup);

  return (
    <Stack gap="lg">
      <ResourceHeader
        name={resourceName}
        entityDisplayName={entityDisplayName}
        namespace={namespace}
        actions={
          isActionable ? (
            <ResourceActions
              namespace={namespace}
              name={resourceName}
              entityGroup={entityGroup}
              showRunButton={showRunButton}
              lockedLaunchOptions={extra.locked_launch_options}
              survey={extra.survey}
            />
          ) : undefined
        }
      />

      <GetAnyBody
        namespace={namespace}
        name={name}
        entityGroup={entityGroup}
        entity={entity as Record<string, any>}
        subElementsEndpoints={subElementsEndpoints}
        childRelationKeys={childRelationKeys}
      />

      <ResourceCards namespace={namespace} entityGroup={entityGroup} name={resourceName} extra={extra} />

      {edit && (
        <EntityUpdateModal
          entityGroup={entityGroup}
          namespace={namespace}
          name={resourceName}
        />
      )}
    </Stack>
  );
}
