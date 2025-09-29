import { JSX, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import {DEV_API_GATEWAY, ENDPOINTS} from "./features/devPanel/api/env.ts";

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
      console.time("boot auth bootstrap");
      try {
        const token = await ensureAccessToken();

        // 보호 리소스 프리-핑, 응답은 무시 -> warmup
        if (token) {
          console.time("boot warmup /me");
          fetch(`${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`, {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
            credentials: "omit",
          })
          .finally(() => console.timeEnd("[boot] warmup /me"))
          .catch(() => void 0);
        }
      } finally {
        // 테스트
        if (alive) setReady(true);
        console.timeEnd("boot auth bootstrap");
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
