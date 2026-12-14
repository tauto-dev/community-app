import { headers } from "next/headers";

import { ROUTES } from "@/config/constants";

import CredentialUpdateModal from "./CredentialUpdateModal";
import HostUpdateModal from "./HostUpdateModal";
import IAMRoleUpdateModal from "./IAMRoleUpdateModal";
import InventoryUpdateModal from "./InventoryUpdateModal";
import NamespaceUserUpdateModal from "./NamespaceUserUpdateModal";
import PlayUpdateModal from "./PlayUpdateModal";
import ProjectUpdateModal from "./ProjectUpdateModal";

/**
 * Renders an entity's update modal over its detail page, server-side.
 *
 * A standalone `get/[name]` page can't reach `@modal/(.)update/[name]` —
 * interception only fires for navigations starting at the entity list level.
 * The detail page opts into the modal with `?edit=1` instead and renders the
 * same component the intercepted route does.
 *
 * Entity groups without an update form (e.g. runs) render nothing.
 */
export default async function EntityUpdateModal({
  entityGroup,
  namespace,
  name,
}: {
  entityGroup: string;
  namespace: string;
  name: string;
}) {
  // Client navigations send the RSC header; a full document load does not. On a
  // deep link there is no in-app entry to go back to, so closing has to navigate
  // to the detail page explicitly — `back()` would leave the app, and the
  // derived fallback would strip `/[name]/edit` down to a bare `get` segment.
  const isClientNavigation = (await headers()).has('rsc');

  const props = {
    namespace,
    name,
    fallbackHref: ROUTES.entityGet(namespace, entityGroup, name),
    preferFallback: !isClientNavigation,
  };

  switch (entityGroup) {
    case "hosts":
      return <HostUpdateModal {...props} />;
    case "credentials":
      return <CredentialUpdateModal {...props} />;
    case "projects":
      return <ProjectUpdateModal {...props} />;
    case "plays":
      return <PlayUpdateModal {...props} />;
    case "inventories":
      return <InventoryUpdateModal {...props} />;
    case "users":
      return <NamespaceUserUpdateModal {...props} />;
    case "roles":
      return <IAMRoleUpdateModal {...props} />;
    default:
      return null;
  }
}
