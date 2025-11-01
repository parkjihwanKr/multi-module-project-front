// src/features/devPanel/api/auth.ts
import { DEV_API_GATEWAY, ENDPOINTS } from "../env";
import { fetchJSON } from "../http";
import { clearAuthMemory, setAccessToken } from "../core/authMemory";

// refresh 중복 호출 방지
let refreshPromise: Promise<string | null> | null = null;

export async function tryRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const url = `${DEV_API_GATEWAY}/${ENDPOINTS.refresh}`;
      try {
        console.time("auth tryRefresh");
        const data = await fetchJSON<any>(url, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "text/plain" },
          body: "",
        });
        const token = data?.accessToken ?? data?.access_token ?? null;
        setAccessToken(token);
        console.timeEnd("auth tryRefresh");
        return token;
      } catch {
        setAccessToken(null);
        console.timeEnd("auth tryRefresh");
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

// 단발성 빠른 시도(옵션)
let refreshInflight: Promise<string | null> | null = null;
export function tryRefreshOnce(): Promise<string | null> {
  if (refreshInflight) return refreshInflight;

  const run = async (): Promise<string | null> => {
    const url = `${DEV_API_GATEWAY}/${ENDPOINTS.refresh}`;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 2500);
    try {
      console.time("auth tryRefreshOnce");
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "text/plain" },
        body: "",
        signal: ctrl.signal,
      });
      let data: any = null;
      try { data = await res.json(); } catch { data = null; }
      const token: string | null = data?.accessToken || data?.access_token || null;

      if (res.ok && token) {
        setAccessToken(token);
        console.timeEnd("auth tryRefreshOnce");
        return token;
      }
      setAccessToken(null);
      console.timeEnd("auth tryRefreshOnce");
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };

  refreshInflight = (async () => {
    const t1 = await run();
    if (t1) return t1;
    try { return await run(); }
    finally { refreshInflight = null; }
  })();

  return refreshInflight;
}

export async function apiLogout() {
  const url = `${DEV_API_GATEWAY}/${ENDPOINTS.logout}`;
  const res = await fetch(url, { method: "POST", credentials: "include" });
  if (res.ok) clearAuthMemory();
  return { ok: res.ok, status: res.status, statusText: res.statusText, data: null as null };
}
