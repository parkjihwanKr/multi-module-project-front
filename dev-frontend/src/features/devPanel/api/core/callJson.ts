// src/features/devPanel/api/core/callJson.ts
import { resolveUrl } from "./../env";
import { ApiError, fetchJSON } from "./../http";
import { authHeaders } from "./authMemory";
import { tryRefresh } from "../auth/auth.ts";

type CallOpts = {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  credentials?: RequestCredentials;
};

export async function callJSON<T>(
    pathOrUrl: string,
    opts: CallOpts = {},
    triedRefresh = false
): Promise<{ ok: boolean; status: number; statusText: string; data: T | null }> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : resolveUrl(pathOrUrl);
  const merged = {
    ...opts,
    headers: { ...(opts.headers ?? {}), ...authHeaders() },
  };

  try {
    console.time(`[api] ${merged.method ?? "GET"} ${url}`);
    const data = await fetchJSON<T>(url, merged);
    console.timeEnd(`[api] ${merged.method ?? "GET"} ${url}`);
    return { ok: true, status: 200, statusText: "OK", data };
  } catch (e: any) {
    console.timeEnd(`[api] ${merged.method ?? "GET"} ${url}`);
    const status = e instanceof ApiError ? e.status : e?.status;
    const statusText = e instanceof ApiError ? e.statusText : e?.statusText;

    // 인증 만료 → 1회 refresh 후 재시도
    if ((status === 401 || status === 419) && !triedRefresh) {
      const newToken = await tryRefresh(); // 없으면 null
      if (newToken) return callJSON<T>(url, opts, true);
      return { ok: false, status: 401, statusText: "Unauthorized", data: null };
    }

    if (e instanceof ApiError) {
      return {
        ok: false,
        status: e.status,
        statusText: e.statusText,
        data: (e.body as T) ?? null,
      };
    }
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, status: 0, statusText: "Network Error", data: msg as unknown as T };
  }
}
