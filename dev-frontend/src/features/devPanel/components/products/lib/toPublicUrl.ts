export function toPublicUrl(key?: string | null): string | null {
  if (!key) return null;
  // 이미 http(s)면 그대로 사용
  if (/^https?:\/\//i.test(key)) return key;
  return `https://dev.baegobiseu.com/${key}`;
}