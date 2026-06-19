import type { UserRole } from "../types/role";

const roleLabels: Record<UserRole, string> = {
  USER: "USER",
  ADMIN: "ADMIN",
  SELLER: "SELLER",
  ILLUSTRATOR: "ILLUSTRATOR",
};

export default function RoleBadge({ role }: { role: UserRole }) {
  return <span className={`role-badge is-${role.toLowerCase()}`}>{roleLabels[role]}</span>;
}
