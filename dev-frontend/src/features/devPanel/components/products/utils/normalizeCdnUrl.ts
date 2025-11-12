// src/features/product/components/products/utils/normalizeCdnUrl.ts
export function normalizeCdnUrl(input?: string | null): string | null {
  if (!input) return null;

  const base =
      (import.meta as any)?.env?.VITE_PUBLIC_ASSET_BASE?.trim() ||
      "https://dev.baegobiseu.com";

  const isCdnHost = (h: string) =>
      /(^|\.)baegobiseu\.com$/i.test(h) ||
      /cloudfront\.net$/i.test(h) ||
      /^cdn\./i.test(h);

  // 절대 URL
  if (/^https?:\/\//i.test(input)) {
    try {
      const url = new URL(input);
      if (isCdnHost(url.hostname)) {
        url.pathname = url.pathname.replace(/^\/+public\//, "/");
      }
      return url.toString();
    } catch {
      return input;
    }
  }

  // 키 문자열
  let key = String(input).replace(/^\/+/, "");
  if (key.startsWith("public/")) key = key.replace(/^public\//, "");
  return `${base}/${key}`;
}
