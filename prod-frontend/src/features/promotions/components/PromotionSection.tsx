import { useState } from "react";
import { ACCESS_TOKEN_ROLE_CLAIM } from "../../auth/api/jwtClaims";
import { useAuth } from "../../auth/hooks/useAuth";
import { usePromotionBanners } from "../hooks/usePromotionBanners";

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
  const { authStatus, claims, user } = useAuth();
  const promotionBanners = usePromotionBanners();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [motionDirection, setMotionDirection] = useState<"next" | "previous">("next");
  const currentPromotion = promotionBanners[currentIndex];
  const isRestrictedPromotionRegistration = currentPromotion.id === "main-promotion-0002"
    && hasAnyRole(
      authStatus,
      ["USER", "ROLE_USER", "ILLUSTRATOR", "ROLE_ILLUSTRATOR"],
      user?.role,
      claims[ACCESS_TOKEN_ROLE_CLAIM],
      claims.role,
    );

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

  return (
    <section className="promotion" aria-label="프로모션">
      <div className="promotion-track">
        <article
          className={`promotion-card promotion-card-${motionDirection}${
            currentPromotion.variant === "secondary" ? " promotion-card-secondary" : ""
          }${
            currentPromotion.imageSrc ? " promotion-card-has-image" : ""
          }`}
          key={currentPromotion.id}
        >
          {currentPromotion.imageSrc ? (
            isRestrictedPromotionRegistration ? (
              <div
                className="promotion-card-image-link promotion-card-image-link-disabled"
                aria-label="프로모션 등록은 판매자 또는 관리자 권한이 필요합니다."
              >
                <picture>
                  {currentPromotion.mobileImageSrc ? <source media="(max-width: 520px)" srcSet={currentPromotion.mobileImageSrc} /> : null}
                  <img className="promotion-visual-image" src={currentPromotion.imageSrc} alt="" />
                </picture>
              </div>
            ) : (
              <a
                className="promotion-card-image-link"
                href={currentPromotion.href}
                aria-label={`${currentPromotion.title} 페이지로 이동`}
              >
                <picture>
                  {currentPromotion.mobileImageSrc ? <source media="(max-width: 520px)" srcSet={currentPromotion.mobileImageSrc} /> : null}
                  <img className="promotion-visual-image" src={currentPromotion.imageSrc} alt="" />
                </picture>
              </a>
            )
          ) : (
            <>
              <div className="promotion-copy">
                <strong>{currentPromotion.title}</strong>
                <p>{currentPromotion.description}</p>
              </div>
              <a
                className="promotion-visual-link"
                href={currentPromotion.href}
                aria-label={`${currentPromotion.title} 페이지로 이동`}
              >
                <span className="promotion-visual-panel" aria-hidden="true" />
              </a>
            </>
          )}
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

function hasAnyRole(authStatus: string, allowedRoles: string[], ...roles: unknown[]): boolean {
  const normalizedAllowedRoles = new Set(allowedRoles.map((role) => role.toUpperCase()));

  return authStatus === "authenticated"
    && roles.some((role) => normalizedAllowedRoles.has(String(role ?? "").trim().toUpperCase()));
}
