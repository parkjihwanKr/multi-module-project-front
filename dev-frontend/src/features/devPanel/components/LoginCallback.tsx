import { setAccessToken } from "../api/client"; // 당신 프로젝트에 이미 있음
import { ENDPOINTS } from "@/features/devPanel/api/env.ts";

async function handleLoginCallback() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  if (!code) return;

  console.log(ENDPOINTS.callback+"?code="+`${encodeURIComponent(code)}`);
  const res = await fetch(
      ENDPOINTS.callback+`?code=${encodeURIComponent(code)}`,
      { method: "GET", credentials: "include" } // 세션 쿠키도 같이 설정
  );
  if (!res.ok) throw new Error(`callback failed: ${res.status}`);
  const data = await res.json(); // { ok, accessToken, expiresIn, ... }

  // ★ 메모리 토큰 채우기 (당신의 client.ts와 호환: camelCase 키)
  setAccessToken(data?.accessToken ?? null);

  // URL에서 ?code 제거하고, 경로를 "/"로 바꾸되 페이지는 리로드하지 않음
  window.history.replaceState({}, "", "/");

  // 앱 다시 그리기 (메모리 토큰이 유지된 상태에서)
  // initApp();
}

(async () => {
  if (location.pathname === "/login/callback") {
    // 콜백 페이지에서만 실행(중복 호출 방지)
    await handleLoginCallback().catch(console.error);
  } else {
    // 일반 경로: 평소대로 앱 시작
    // initApp();
  }
})();
