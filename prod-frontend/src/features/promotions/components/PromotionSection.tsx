import { useState } from "react";
import { registerMememojiPromotion, registerPromotion } from "../api/registerPromotion";
import { promotionBanners } from "../data/mockPromotions";

export default function PromotionSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPromotion = promotionBanners[currentIndex];

  const showPreviousPromotion = () => {
    setCurrentIndex((index) => (index === 0 ? promotionBanners.length - 1 : index - 1));
  };

  const showNextPromotion = () => {
    setCurrentIndex((index) => (index + 1) % promotionBanners.length);
  };

  const registerCurrentPromotion = async () => {
    if (currentPromotion.id === "mememoji-create") {
      await registerMememojiPromotion();
      return;
    }

    await registerPromotion({
      title: currentPromotion.title,
      description: currentPromotion.description,
    });
  };

  return (
    <section className="promotion" aria-label="프로모션">
      <div className="promotion-track">
        <a
          className={`promotion-card${currentPromotion.variant === "secondary" ? " promotion-card-secondary" : ""}`}
          href={currentPromotion.href}
          key={currentPromotion.id}
          onClick={() => void registerCurrentPromotion()}
        >
          <strong>{currentPromotion.title}</strong>
          <p>{currentPromotion.description}</p>
        </a>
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
        <strong>
          {currentIndex + 1} / {promotionBanners.length}
        </strong>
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
