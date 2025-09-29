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

      performance.mark("cb:start");
      const ac = new AbortController();
      // 8초 타임 아웃
      setTimeout(() => ac.abort(), 8000);
      console.time("[cb] fetch callback");
      performance.mark("cb:fetch:start");

      const res = await fetch(`${ENDPOINTS.callback}?code=${encodeURIComponent(code!)}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' },
        cache: "no-store",
        redirect: "follow",
        signal: ac.signal,
      });

      performance.mark("cb:fetch:end");
      console.timeEnd("cb fetch callback");

      if (!res.ok) throw new Error(`callback failed: ${res.status}`);

      const st = res.headers.get("server-timing") || "";
      if (st) console.log("cb server-timing:", st);

      console.time("cb parse json");
      performance.mark("cb:json:start");
      const data = await res.json();

      performance.mark("cb:json:end");
      console.timeEnd("cb parse json");

      // 1) 메모리에 토큰 주입
      console.time("[cb] set tokens");
      const accessToken = data?.accessToken ?? data?.access_token ?? null;
      const idToken = data?.idToken ?? data?.id_token ?? null;
      setAccessToken(accessToken);
      setIdToken(idToken);
      console.timeEnd("[cb] set tokens");

      // 2) 즉시 라우팅
      console.time("cb navigate");
      const returnTo = sessionStorage.getItem("returnTo") || "/";
      sessionStorage.removeItem("returnTo");
      navigate(returnTo, { replace: true });
      console.timeEnd("cb navigate");

      performance.mark("cb:end");
      performance.measure("cb:fetch", "cb:fetch:start", "cb:fetch:end");
      performance.measure("cb:json", "cb:json:start", "cb:json:end");
      const m = performance.getEntriesByType("measure");
      const mm = Object.fromEntries(m.map(x => [x.name, Math.round(x.duration)]));
      console.log("cb measures(ms)", mm);
    })().catch(() => navigate("/", { replace: true }));
  }, [navigate]);

  return null;
}
