import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AuthenticatedRoute() {
  const location = useLocation();
  const { authStatus } = useAuth();

  if (authStatus === "checking") {
    return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  }

  if (authStatus === "guest") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
