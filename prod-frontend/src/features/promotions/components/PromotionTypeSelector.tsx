import { PROMOTION_TYPE_OPTIONS } from "../constants/promotionCreate";
import type { PromotionType } from "../types";

type PromotionTypeSelectorProps = {
  selectedType: PromotionType;
  onSelect: (type: PromotionType) => void;
};

export default function PromotionTypeSelector({ selectedType, onSelect }: PromotionTypeSelectorProps) {
  return (
    <div className="promotion-type-section" aria-label="프로모션 타입별 비용 안내">
      <span className="promotion-type-section-title">프로모션 타입</span>
      <div className="promotion-price-guide">
        {PROMOTION_TYPE_OPTIONS.map((type) => (
          <button
            key={type.value}
            type="button"
            className={type.value === selectedType ? "is-active" : undefined}
            onClick={() => onSelect(type.value)}
          >
            <strong>{type.label}</strong>
            <span>{type.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
