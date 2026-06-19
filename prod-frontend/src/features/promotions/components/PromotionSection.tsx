import { useState } from "react";
import { registerMememojiPromotion, registerPromotion } from "../api/registerPromotion";
import { promotionBanners } from "../constants/mockPromotions";

type PromotionPaginationProps = {
  currentIndex: number;
  total: number;
  onSelect: (index: number) => void;
};

function PromotionPagination({ currentIndex, total, onSelect }: PromotionPaginationProps) {
  return (
    <div className="promotion-pagination" aria-label="프로모션 페이지 선택">
      {Array.from({ length: total }, (_, index) => (
        <button
          type="button"
          className={index === currentIndex ? "is-active" : undefined}
          key={index}
          onClick={() => onSelect(index)}
          aria-label={`${index + 1}번 프로모션 보기`}
          aria-current={index === currentIndex ? "page" : undefined}
        >
          <span>{String(index + 1).padStart(2, "0")}</span>
        </button>
      ))}
    </div>
  );
}

export default function PromotionSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [motionDirection, setMotionDirection] = useState<"next" | "previous">("next");
  const currentPromotion = promotionBanners[currentIndex];

  const showPreviousPromotion = () => {
    setMotionDirection("previous");
    setCurrentIndex((index) => (index === 0 ? promotionBanners.length - 1 : index - 1));
  };

  const showNextPromotion = () => {
    setMotionDirection("next");
    setCurrentIndex((index) => (index + 1) % promotionBanners.length);
  };

  const selectPromotion = (index: number) => {
    setMotionDirection(index >= currentIndex ? "next" : "previous");
    setCurrentIndex(index);
  };

  const registerCurrentPromotion = async () => {
    const startAt = new Date();
    const endAt = new Date(startAt);
    endAt.setDate(endAt.getDate() + 14);

    if (currentPromotion.id === "mememoji-create") {
      await registerMememojiPromotion();
      return;
    }

    await registerPromotion({
      productId: currentPromotion.id,
      type: "MAIN_BANNER",
      title: currentPromotion.title,
      description: currentPromotion.description,
      promotionFee: "0",
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      termsAgreed: true,
    });
  };

  return (
    <section className="promotion" aria-label="프로모션">
      <div className="promotion-track">
        <article
          className={`promotion-card promotion-card-${motionDirection}${
            currentPromotion.variant === "secondary" ? " promotion-card-secondary" : ""
          }`}
          key={currentPromotion.id}
        >
          <div className="promotion-copy">
            <strong>{currentPromotion.title}</strong>
            <p>{currentPromotion.description}</p>
          </div>
          <a
            className="promotion-visual-link"
            href={currentPromotion.href}
            onClick={() => void registerCurrentPromotion()}
            aria-label={`${currentPromotion.title} 페이지로 이동`}
          >
            <span className="promotion-visual-panel" aria-hidden="true" />
          </a>
        </article>
      </div>
      <div className="promotion-controls" aria-label="프로모션 페이지 이동">
        <button
          className="promotion-image-button"
          type="button"
          aria-label="이전 프로모션"
          onClick={showPreviousPromotion}
        >
          <span className="promotion-prev-icon" aria-hidden="true" />
        </button>
        <PromotionPagination currentIndex={currentIndex} total={promotionBanners.length} onSelect={selectPromotion} />
        <button
          className="promotion-image-button"
          type="button"
          aria-label="다음 프로모션"
          onClick={showNextPromotion}
        >
          <span className="promotion-next-icon" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
