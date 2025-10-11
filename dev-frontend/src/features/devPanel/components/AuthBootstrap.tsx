import { JSX, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { DEV_API_GATEWAY, ENDPOINTS } from "../api/env";
import { tryRefreshOnce, getAccessToken } from "../api/client.ts";
import {useMeStore} from "../store/meStore.ts";

/**
 * 초기 화면 렌더를 막지 않고, refresh는 백그라운드에서 단 한 번만 수행합니다.
 * - /login/callback 경로에선 refresh를 스킵 (콜백 컴포넌트가 처리)
 * - 보호 API 사전워밍업(/v1/users/me)은 토큰이 준비된 뒤 비동기로 수행
 */
export default function AuthBootstrap({ children }: { children: JSX.Element }) {
  const [ready, setReady] = useState(false);
  const location = useLocation();
  const refreshMe = useMeStore(s => s.refreshMe);

  useEffect(() => {
    const tid = setTimeout(() => {
      void tryRefreshOnce()
      .catch(() => void 0)
      .finally(async () => {
        // 캐시에 /v1/users/me GET 요청에 대한 정보 적재
        await refreshMe();
      });
    }, 0);
    return () => clearTimeout(tid);
  }, [location.pathname, refreshMe]);

  if (!ready) return null; // 필요 시 스피너/스켈레톤 넣기
  return children;
}
