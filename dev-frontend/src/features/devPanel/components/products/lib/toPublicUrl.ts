import {ENDPOINTS} from "../../../api/env";

export function toPublicUrl(key?: string | null): string | null {
  if (!key) return null;
  if (/^https?:\/\//i.test(key)) return key;

  const base =
      (import.meta as any).env?.VITE_PUBLIC_ASSET_BASE
      ?? ENDPOINTS.cdn;

  // 앞의 슬래시 제거
  let norm = String(key).replace(/^\/+/, "");

  // base가 CloudFront/CDN 계열이면 public/ 프리픽스 제거
  const isCdnBase =
      /cloudfront\.net/i.test(base) ||
      /(^https?:\/\/)?cdn\./i.test(base) ||
      /baegobiseu\.com/i.test(base); // 필요시 좁혀도 됨

  if (isCdnBase && /^public\//.test(norm)) {
    norm = norm.replace(/^public\//, "");
  }

  return `${base}/${norm}`;
}
