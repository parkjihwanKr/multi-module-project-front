// toPublicUrl.ts
import {ENDPOINTS} from "../../../../devPanel/api/env";

export const toPublicUrl = (key?: string | null) => {
  const cdnBase =
      (import.meta as any)?.env?.VITE_PUBLIC_ASSET_BASE?.trim() ||
      ENDPOINTS.cdn;

  if (!key) return null;
  if (/^https?:\/\//i.test(key)) {
    try {
      const u = new URL(key);
      // CDN/앱 도메인이면 /public/ 제거
      const isCdn =
          /(^|\.)baegobiseu\.com$/i.test(u.hostname) ||
          /cloudfront\.net$/i.test(u.hostname) ||
          /^cdn\./i.test(u.hostname);
      if (isCdn) u.pathname = u.pathname.replace(/^\/+public\//, "/");
      return u.toString();
    } catch {
      return key;
    }
  }
  // 키 문자열이면 /public/ 제거 후 CDN base 부착
  const norm = String(key)
  .replace(/^\/+/, "")
  .replace(/^public\//, "");
  return `${cdnBase}/${norm}`;
};
