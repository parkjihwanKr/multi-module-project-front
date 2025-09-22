import {JSX, useEffect, useState} from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// 기존 페이지/컴포넌트
import DevHome from "./features/devPanel/pages/DevHome";
import LoginCallback from "./features/devPanel/components/LoginCallback";

// 메모리 토큰 확보 유틸 (client.ts에 추가/수정: 아래 주석 참고)
import { ensureAccessToken } from "./features/devPanel/api/client";

function AuthBootstrap({ children }: { children: JSX.Element }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await ensureAccessToken();
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (!ready) return null; // 또는 로딩 스피너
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
