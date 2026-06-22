import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { requestAuthSession } from "../api/authSession";

export default function AuthenticatedRoute() {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let isActive = true;

    void requestAuthSession().then((session) => {
      if (isActive) {
        setIsLoggedIn(session.isLoggedIn);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  if (isLoggedIn === null) {
    return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
