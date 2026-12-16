import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";

/**
 * 대상 밈모지의 소유 여부는 서버에서 확인한다. 이 가드는 로그인 여부만 확인한다.
 */
export default function AdminOrMemeEmojiOwnerRoute({ children }: { children: ReactNode }) {
  const { authStatus } = useAuth();

  if (authStatus === "checking") return <p role="status">권한을 확인하고 있습니다.</p>;
  return authStatus === "authenticated" ? <>{children}</> : <Navigate to="/403" replace />;
}
