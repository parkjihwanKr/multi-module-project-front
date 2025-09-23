import { JSX, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ENDPOINTS } from "./features/devPanel/api/env.ts";

import DevHome from "./features/devPanel/pages/DevHome";
import LoginCallback from "./features/devPanel/components/LoginCallback";
import { ensureAccessToken } from "./features/devPanel/api/client";

function AuthBootstrap({ children }: { children: JSX.Element }) {
  const [ready, setReady] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let alive = true;

    // 콜백 페이지에서는 refresh를 건너뜀
    if (location.pathname.startsWith(ENDPOINTS.loginCallback)) {
      setReady(true);
      return;
    }

    (async () => {
      try {
        await ensureAccessToken();
      } finally {
        if (alive) setReady(true);
      }
    })();

    return () => {
      alive = false;
    };
  }, [location.pathname]);

  if (!ready) return null; // 로딩 스피너나 placeholder 가능
  return children;
}

export default function App() {
  return (
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route path="/" element={<DevHome />} />
            <Route path="/login/callback" element={<LoginCallback />} />
          </Routes>
        </AuthBootstrap>
      </BrowserRouter>
  );
}
