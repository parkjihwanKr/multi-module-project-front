import type { PromotionBanner, PromotionBannerManifest } from "../types";

const PUBLIC_ASSET_ORIGIN = (
  import.meta.env.VITE_PUBLIC_ASSET_ORIGIN || "https://d2sz3qaemqgle0.cloudfront.net"
).replace(/\/+$/, "");
const PUBLIC_JSON_ORIGIN = import.meta.env.VITE_PUBLIC_JSON_ORIGIN?.replace(/\/+$/, "");

export async function getPromotionBannerManifest(): Promise<PromotionBanner[]> {
  const manifestUrl = `${PUBLIC_JSON_ORIGIN || PUBLIC_ASSET_ORIGIN}/promotion/main-banner-promotion.json`;
  const response = await fetch(manifestUrl, {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error("프로모션 배너 manifest를 불러오지 못했습니다.");
  }

  const manifest = await response.json() as PromotionBannerManifest;
  const now = Date.now();

  return (manifest.promotions ?? [])
    .filter((promotion) => isDisplayablePromotion(promotion, now))
    .sort((left, right) => left.sequence - right.sequence)
    .map((promotion) => ({
      id: promotion.id,
      title: promotion.title || "진행 중인 프로모션",
      description: promotion.description || "진행 중인 프로모션을 확인해보세요.",
      href: `/promotions/${encodeURIComponent(promotion.id)}`,
      imageSrc: toPublicAssetUrl(promotion.imageKey),
      mobileImageSrc: toPublicAssetUrl(promotion.mobileImageKey || promotion.imageKey),
      variant: "primary",
    }));
}

function isDisplayablePromotion(promotion: PromotionBannerManifest["promotions"][number], now: number): boolean {
  return promotion.status === "ACTIVE"
    && Boolean(toPublicAssetUrl(promotion.imageKey))
    && Date.parse(promotion.startAt) <= now
    && now <= Date.parse(promotion.endAt);
}

function toPublicAssetUrl(key: string): string | undefined {
  const trimmedKey = key?.trim();
  if (!trimmedKey) return undefined;
  if (/^https?:\/\//i.test(trimmedKey)) return trimmedKey;

  const encodedKey = trimmedKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${PUBLIC_ASSET_ORIGIN}/${encodedKey}`;
}
