// main.ts
import { setAccessToken } from "../api/client";
import { ENDPOINTS } from "@/features/devPanel/api/env.ts";

async function handleLoginCallback() {
  const params = new URLSearchParams(location.search);
  const code  = params.get("code");
  const state = params.get("state");
  if (!code) return;

  // 1) state 검증
  const expected = sessionStorage.getItem("oauth_state");
  sessionStorage.removeItem("oauth_state");
  if (!state || !expected || state !== expected) {
    throw new Error("Invalid OAuth state");
  }

  // 2) 코드 교환
  const res = await fetch(`${ENDPOINTS.callback}?code=${encodeURIComponent(code)}`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw new Error(`callback failed: ${res.status}`);
  const data = await res.json(); // { ok, accessToken, ... }

  // 3) 메모리 토큰 채우기
  setAccessToken(data?.accessToken ?? null);

  // 4) URL 정리 (code/state 제거)
  window.history.replaceState({}, "", "/");

  // 5) 원래 가려던 곳으로 복귀
  const returnTo = sessionStorage.getItem("returnTo") || "/";
  sessionStorage.removeItem("returnTo");

  // SPA라면 라우터로 이동(리로드 없이). 바닐라면 아래 중 하나 택1:
  // - 리로드 없이 앱 재그리기: initApp(); window.history.replaceState({}, "", returnTo);
  // - 간단히 이동(리로드됨): 
  window.location.replace(returnTo);
}

(async () => {
  if (location.pathname === "/login/callback") {
    await handleLoginCallback().catch(console.error);
  } else {
    // 일반 경로: 평소대로 앱 시작 (필요 시 사일런트 리프레시)
  }
})();
