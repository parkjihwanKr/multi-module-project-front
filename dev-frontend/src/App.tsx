import { JSX, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { DEV_API_GATEWAY, ENDPOINTS } from "./features/devPanel/api/env";
import { tryRefreshOnce, getAccessToken } from "./features/devPanel/api/client.ts";

/**
 * 초기 화면 렌더를 막지 않고, refresh는 백그라운드에서 단 한 번만 수행합니다.
 * - /login/callback 경로에선 refresh를 스킵 (콜백 컴포넌트가 처리)
 * - 보호 API 사전워밍업(/v1/users/me)은 토큰이 준비된 뒤 비동기로 수행
 */
export default function AuthBootstrap({ children }: { children: JSX.Element }) {
  const [ready, setReady] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let alive = true;

    // 1) 화면을 우선 렌더 (콜백 페이지 포함해 즉시 표시)
    setReady(true);

    // 2) 콜백 페이지는 별도 처리하므로 여기서는 refresh 스킵
    if (location.pathname.startsWith(ENDPOINTS.loginCallback)) {
      return () => {
        alive = false;
      };
    }

    // 3) 다음 틱에 비동기로 refresh 1회만 수행 (렌더 비차단)
    const tid = setTimeout(() => {
      console.time("[boot] auth bootstrap");
      void tryRefreshOnce()
      .catch(() => void 0)
      .finally(() => {
        console.timeEnd("[boot] auth bootstrap");

        // 토큰이 준비됐으면 보호 API 사전 워밍업 (응답은 버림)
        const token = getAccessToken();
        if (token && alive) {
          console.time("[boot] warmup /me");
          fetch(`${DEV_API_GATEWAY}/${ENDPOINTS.myInfo}`, {
            method: "GET",
            credentials: "omit",
            headers: { Authorization: `Bearer ${token}` },
          })
          .catch(() => void 0)
          .finally(() => console.timeEnd("[boot] warmup /me"));
        }
      });
    }, 0);

    return () => {
      alive = false;
      clearTimeout(tid);
    };
  }, [location.pathname]);

  if (!ready) return null; // 필요 시 스피너/스켈레톤 넣기
  return children;
}
