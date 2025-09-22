import {JSX, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import {getAccessToken, setAccessToken} from "../api/client";
import { ENDPOINTS } from "../api/env"; // alias 없이 상대경로 권장

export default function LoginCallback(): JSX.Element | null {
  const navigate = useNavigate();

  console.log("LoginCallback mounted");

  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get("code");
      if (!code) { navigate("/", { replace: true }); return; }

      const res
          = await fetch(`${ENDPOINTS.callback}?code=${encodeURIComponent(code!)}`, {
        method: 'GET', credentials: 'include', headers: { 'Accept': 'application/json' },
      });

      if (!res.ok) throw new Error(`callback failed: ${res.status}`);
      const data = await res.json();
      console.log("callback response (stringified):", JSON.stringify(data));
      console.log("data.accessToken (direct):", data.accessToken);
      console.log("data.hasOwnProperty('accessToken'):", Object.prototype.hasOwnProperty.call(data, 'accessToken'));
      console.log("Object.keys(data):", Object.keys(data));
      // 1) 메모리에 토큰 주입
      const token = data?.accessToken ?? data?.access_token ?? null;
      console.log("computed token:", token);
      setAccessToken(token);
      console.log("after setAccessToken getAccessToken():", getAccessToken());
      // (선택) 사용자가 강제로 새로고침해도 복구되게, 1회성 브리지
      if (data?.accessToken) {
        sessionStorage.setItem("boot_access_token", data.accessToken);
      }

      // 2) SPA 내에서 바로 홈(or returnTo)으로 전환 (풀 리로드 없음)
      const returnTo = sessionStorage.getItem("returnTo") || "/";
      sessionStorage.removeItem("returnTo");
      navigate(returnTo, { replace: true });
    })().catch(() => navigate("/", { replace: true }));
  }, [navigate]);

  return null;
}
