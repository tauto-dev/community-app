import {
  HiOutlineCog,
  HiOutlineExclamation,
  HiOutlineFingerPrint,
  HiOutlineLightningBolt,
  HiOutlineMail,
  HiOutlineServer,
  HiOutlineShieldCheck,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from "react-icons/hi";
import type { SectionDef } from "@/components/features/namespace/WorkspaceSectionNav";

/**
 * The workspace page's sections, in page order — the side nav renders them and
 * the loading skeleton sizes itself from them. A plain module (not the
 * `'use client'` nav) so the server-rendered skeleton can import it.
 */
export const WORKSPACE_SECTIONS: SectionDef[] = [
  { id: "section-hero", label: "Command Center", icon: HiOutlineCog },
  { id: "section-quickstats", label: "Quick Stats", icon: HiOutlineLightningBolt },
  { id: "section-access", label: "Access & Risk", icon: HiOutlineShieldCheck },
  { id: "section-identity", label: "Identity", icon: HiOutlineFingerPrint },
  { id: "section-infra", label: "Infrastructure", icon: HiOutlineServer },
  { id: "section-members", label: "Members", icon: HiOutlineUsers },
  { id: "section-roles", label: "IAM", icon: HiOutlineUserGroup },
  { id: "section-invitations", label: "Invitations", icon: HiOutlineMail },
  { id: "section-danger", label: "Danger Zone", icon: HiOutlineExclamation, tone: "danger" },
];
