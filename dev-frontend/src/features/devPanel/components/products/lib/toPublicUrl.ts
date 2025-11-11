// toPublicUrl.ts
import {ENDPOINTS} from "../../../../devPanel/api/env";

export function toPublicUrl(key?: string | null): string | null {
  if (!key) return null;
  // 이미 절대 URL이면 그대로 사용
  if (/^https?:\/\//i.test(key)) return key;

  const base =
      (import.meta as any).env?.VITE_PUBLIC_ASSET_BASE
      ?? ENDPOINTS.cdn;

  // 앞 슬래시 제거
  let norm = String(key).replace(/^\/+/, "");

  // base가 CDN/앱 도메인이면 public/ 프리픽스 제거 → /users/... 형태로
  const isCdnBase =
      /cloudfront\.net/i.test(base) ||
      /(^https?:\/\/)?cdn\./i.test(base) ||
      /(^https?:\/\/)?dev\.baegobiseu\.com$/i.test(base);

  if (isCdnBase && /^public\//.test(norm)) {
    norm = norm.replace(/^public\//, "");
  }

  return `${base}/${norm}`;
}
