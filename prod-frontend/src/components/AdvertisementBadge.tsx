export function isAdvertisement(score?: number | null) {
  return typeof score === "number" && Number.isFinite(score) && score !== 0;
}

export default function AdvertisementBadge() {
  return <span className="advertisement-badge" aria-label="유료 광고 상품">광고 · AD</span>;
}
