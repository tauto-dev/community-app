export interface User {
  id: number;
  name: string;
  roles: Array<{ name: string; description?: string }>;
}

export interface IAMRoleItem {
  id?: number;
  name: string;
  description?: string;
}

export interface InvitationItem {
  id: number;
  invited_name: string;
  used: boolean;
  expires_at: string;
  createdAt: string;
  /** Community only, and only while the invite still works. A secret. */
  invite_url?: string | null;
}
