import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { formatKoreaDateRange } from "../../../common/utils/koreaDate";
import FormSection from "../../../components/FormSection";
import StatusBadge from "../../../components/StatusBadge";
import ReviewDecisionPageFrame from "../../../components/review/ReviewDecisionPageFrame";
import { approvePromotionDraft } from "../api/approvePromotionDraft";
import { getPromotion, type PromotionDetail } from "../api/getPromotion";
import PromotionFinalImagePreview from "../components/PromotionFinalImagePreview";
import PromotionTargetTypeBadge from "../components/PromotionTargetTypeBadge";

const promotionRejectReasons = [
  { value: "ADMIN_REJECTED", label: "관리자 검수 반려" },
  { value: "POLICY_VIOLATION", label: "프로모션 정책 위반" },
  { value: "PRODUCT_UNAVAILABLE", label: "대상 상품을 사용할 수 없음" },
  { value: "ETC", label: "기타" },
] as const;

export default function PromotionReviewDecisionPage() {
  const { promotionId } = useParams();
  const navigate = useNavigate();
  const [promotion, setPromotion] = useState<PromotionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApproving, setIsApproving] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!promotionId) {
      setIsLoading(false);
      setErrorMessage("프로모션 ID가 없습니다.");
      return;
    }

    let active = true;
    setIsLoading(true);
    setErrorMessage("");
    void getPromotion(promotionId)
      .then((response) => { if (active) setPromotion(response); })
      .catch(() => { if (active) setErrorMessage("프로모션 정보를 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [promotionId]);

  const handleDecision = async (approved: boolean) => {
    if (!promotionId) {
      setErrorMessage("프로모션 ID가 없습니다.");
      return;
    }

    const cancelReason = rejectReason.trim();
    if (!approved && !cancelReason) {
      setErrorMessage("거절 사유를 입력해 주세요.");
      return;
    }

    setIsApproving(true);
    setErrorMessage("");
    try {
      await approvePromotionDraft(promotionId, approved, cancelReason || undefined);
      navigate("/promotions/draft-approvals", { replace: true });
    } catch {
      setErrorMessage(`프로모션 ${approved ? "승인" : "거절"}에 실패했습니다. 잠시 후 다시 시도해 주세요.`);
    } finally {
      setIsApproving(false);
    }
  };

  return (
    <ReviewDecisionPageFrame breadcrumb="프로모션 > 초안 승인" title="프로모션 초안 승인 처리">
        {isLoading ? <p role="status">프로모션 정보를 불러오는 중입니다.</p> : null}
        {!isLoading && promotion ? <div className="promotion-create-layout">
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field"><span>프로모션 ID</span><input readOnly value={promotion.id} /></label>
              <label className="promotion-create-field"><span>프로모션 제목</span><input readOnly value={promotion.title || "-"} /></label>
              <label className="promotion-create-field"><span>프로모션 설명</span><textarea readOnly value={promotion.description || "등록된 설명이 없습니다."} rows={4} /></label>
            </FormSection>
            <FormSection number={2} title="프로모션 정보">
              <div className="product-form-two-column">
                <label><span>대상</span><input readOnly value={promotion.targetName || promotion.targetId} /></label>
                <label><span>유형</span><input readOnly value={promotion.type} /></label>
                <label><span>비용</span><input readOnly value={promotion.promotionFee} /></label>
                <label><span>기간</span><input readOnly value={formatKoreaDateRange(promotion.startAt, promotion.endAt)} /></label>
              </div>
            </FormSection>
            <FormSection number={3} title="첨부 이미지">
              <PromotionFinalImagePreview imageRef={promotion.imageRef} mobileImageRef={promotion.mobileImageRef} />
            </FormSection>
            <FormSection number={4} title="거절 사유">
              <label className="promotion-create-field">
                <span>거절 사유</span>
                <select
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                >
                  <option value="">거절 사유를 선택해 주세요.</option>
                  {promotionRejectReasons.map((reason) => (
                    <option key={reason.value} value={reason.value}>{reason.label}</option>
                  ))}
                </select>
              </label>
            </FormSection>
          </div>
          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>프로모션 요약</h2>
              <dl>
                <div><dt>검수 상태</dt><dd><StatusBadge status={promotion.status} /></dd></div>
                <div><dt>대상 유형</dt><dd><PromotionTargetTypeBadge targetType={promotion.targetType} /></dd></div>
              </dl>
            </section>
            <div className="product-review-decision-actions">
              <button
                type="button"
                className="promotion-create-submit"
                disabled={isApproving || !promotionId || !promotion}
                onClick={() => void handleDecision(true)}
              >
                {isApproving ? "승인 처리 중..." : "승인"}
              </button>
              <button
                type="button"
                className="product-review-reject-button"
                disabled={isApproving || !promotionId || !promotion}
                onClick={() => void handleDecision(false)}
              >
                {isApproving ? "처리 중..." : "거절"}
              </button>
            </div>
          </aside>
        </div> : null}
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
    </ReviewDecisionPageFrame>
  );
}
