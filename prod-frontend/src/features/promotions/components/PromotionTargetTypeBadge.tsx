const targetTypeLabels: Record<string, string> = {
  PRODUCT: "상품",
  EMOJI: "이모지",
  MEME_EMOJI: "밈모지",
  "MEME-EMOJI": "밈모지",
};

export default function PromotionTargetTypeBadge({ targetType }: { targetType?: string | null }) {
  const normalizedType = targetType?.trim().toUpperCase() ?? "";
  const label = targetTypeLabels[normalizedType] ?? (targetType?.trim() || "대상 미지정");

  return <span className="status-badge status-badge--tone-info promotion-target-type-badge">{label}</span>;
}
