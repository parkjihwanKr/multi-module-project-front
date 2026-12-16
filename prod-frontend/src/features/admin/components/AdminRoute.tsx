import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";

const ADMIN_ROLES = new Set(["ADMIN", "ROLE_ADMIN"]);

export default function AdminRoute({ children }: { children: ReactNode }) {
  const { authStatus, claims, user } = useAuth();

  if (authStatus === "checking") return <p role="status">권한을 확인하고 있습니다.</p>;
  const roles = [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role]
    .map((role) => String(role ?? "").trim().toUpperCase());

  return authStatus === "authenticated" && roles.some((role) => ADMIN_ROLES.has(role))
    ? <>{children}</>
    : <Navigate to="/403" replace />;
}
