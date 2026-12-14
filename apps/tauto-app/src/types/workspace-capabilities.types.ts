export interface CapabilityState {
  allowed: boolean;
  reason?: string;
  /** Not offered by this edition at all (community): hide it, don't show a permission lock. */
  unavailable?: boolean;
}

export interface WorkspaceCapabilities {
  namespace: {
    delete: CapabilityState;
    leave: CapabilityState;
  };
  users: {
    read: CapabilityState;
    write: CapabilityState;
  };
  roles: {
    read: CapabilityState;
    write: CapabilityState;
  };
  invitations: {
    read: CapabilityState;
    write: CapabilityState;
  };
  sso: {
    read: CapabilityState;
    write: CapabilityState;
  };
  kubernetes: {
    read: CapabilityState;
    write: CapabilityState;
  };
  security: {
    read: CapabilityState;
    write: CapabilityState;
  };
  statistics: {
    read: CapabilityState;
  };
  billing: {
    read: CapabilityState;
    write: CapabilityState;
    /** DELETE /payment-methods/{id} requires billing:d, not billing:w. */
    delete: CapabilityState;
  };
}

/**
 * Whether the signed-in user can leave a workspace, from the Root API's
 * `GET /api/v1/namespaces/{name}/departure-check`.
 *
 * A workspace with more than one member must always keep at least one member
 * holding role-management access, so the last one who has it cannot walk out.
 * This is the pre-emptive answer used to disable the Leave control with a
 * reason; the same rule is enforced on the departure itself, which is what
 * actually protects the workspace.
 */
export interface DepartureCheck {
  can_leave: boolean;
  /** Set only when `can_leave` is false. Safe to show verbatim. */
  reason: string | null;
  member_count: number;
  /** Null when the workspace's database is unavailable and roles are unreadable. */
  administrator_count: number | null;
}
