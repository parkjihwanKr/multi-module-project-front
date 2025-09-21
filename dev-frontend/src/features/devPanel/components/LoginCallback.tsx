import {JSX, useEffect} from "react";
import { setAccessToken } from "../api/client";
import { ENDPOINTS } from "@/features/devPanel/api/env";

export default function LoginCallback(): JSX.Element | null {
  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get("code");
      if (!code) return;

      const res = await fetch(
          `${ENDPOINTS.callback}?code=${encodeURIComponent(code)}`,
          { method: "GET", credentials: "include" }
      );
      if (!res.ok) throw new Error(`callback failed: ${res.status}`);
      const data = await res.json();

      setAccessToken(data?.accessToken ?? null);

      // URL에서 ?code 제거 (리로드 없음)
      window.history.replaceState({}, "", "/");

      // 필요 시 복귀 경로 처리
      // const returnTo = sessionStorage.getItem("returnTo") || "/";
      sessionStorage.removeItem("returnTo");
    })().catch(console.error);
  }, []);

  return null; // 로딩만 하는 페이지
}