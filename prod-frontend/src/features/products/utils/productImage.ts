const PUBLIC_ASSET_ORIGIN = (
  import.meta.env.VITE_PUBLIC_ASSET_ORIGIN || "https://d2sz3qaemqgle0.cloudfront.net"
).replace(/\/+$/, "");

export function toPublicProductImageUrl(key: string | null | undefined) {
  const trimmedKey = key?.trim();
  if (!trimmedKey) return undefined;
  if (/^https?:\/\//i.test(trimmedKey)) return trimmedKey;
  if (!PUBLIC_ASSET_ORIGIN) return undefined;

  const encodedKey = trimmedKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${PUBLIC_ASSET_ORIGIN}/${encodedKey}`;
}
