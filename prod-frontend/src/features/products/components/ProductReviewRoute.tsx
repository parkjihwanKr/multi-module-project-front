import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";
import { hasProductReviewRole } from "../utils/productAccess";

type ProductReviewRouteProps = { children: ReactNode };

export default function ProductReviewRoute({ children }: ProductReviewRouteProps) {
  const { authStatus, claims, user } = useAuth();

  if (authStatus === "checking") return <p role="status">로그인 상태를 확인하고 있습니다.</p>;

  const canReviewProducts =
    authStatus === "authenticated" &&
    [user?.role, claims[ACCESS_TOKEN_ROLE_CLAIM], claims.role].some(hasProductReviewRole);

  return canReviewProducts ? <>{children}</> : <Navigate to="/403" replace />;
}
