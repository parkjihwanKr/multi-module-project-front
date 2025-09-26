import {JSX, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {setAccessToken, setIdToken} from "../api/client";
import {ENDPOINTS} from "../api/env";

export default function LoginCallback(): JSX.Element | null {
  const navigate = useNavigate();

  console.log("LoginCallback mounted");

  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get("code");
      if (!code) { navigate("/", { replace: true }); return; }

      const ac = new AbortController();
      // 8초 타임 아웃
      setTimeout(() => ac.abort(), 8000);
      const res = await fetch(`${ENDPOINTS.callback}?code=${encodeURIComponent(code!)}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' },
        cache: "no-store",
        redirect: "follow",
        signal: ac.signal,
      });

      if (!res.ok) throw new Error(`callback failed: ${res.status}`);
      const data = await res.json();

      // 1) 메모리에 토큰 주입
      const accessToken = data?.accessToken ?? data?.access_token ?? null;
      const idToken = data?.idToken ?? data?.id_token ?? null;
      setAccessToken(accessToken);
      setIdToken(idToken);

      // 2) 즉시 라우팅
      // accessToken 로직 삭제 후, 재점검
      const returnTo = sessionStorage.getItem("returnTo") || "/";
      sessionStorage.removeItem("returnTo");
      navigate(returnTo, { replace: true });

    })().catch(() => navigate("/", { replace: true }));
  }, [navigate]);

  return null;
}
