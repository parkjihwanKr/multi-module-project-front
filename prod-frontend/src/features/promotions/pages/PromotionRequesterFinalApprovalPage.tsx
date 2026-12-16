import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FinalApprovalActions from "../../../common/components/FinalApprovalActions";
import { formatKoreaDateRange } from "../../../common/utils/koreaDate";
import FormSection from "../../../components/FormSection";
import ReviewDecisionPageFrame from "../../../components/review/ReviewDecisionPageFrame";
import StatusBadge from "../../../components/StatusBadge";
import PromotionTargetTypeBadge from "../components/PromotionTargetTypeBadge";
import { approveRequesterPromotionFinal } from "../api/approveRequesterPromotionFinal";
import PromotionFinalImagePreview from "../components/PromotionFinalImagePreview";
import { getPromotion, type PromotionDetail } from "../api/getPromotion";

export default function PromotionRequesterFinalApprovalPage() {
  const { promotionId } = useParams();
  const navigate = useNavigate();
  const [promotion, setPromotion] = useState<PromotionDetail | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!promotionId) return;
    let active = true;
    void getPromotion(promotionId)
      .then((response) => { if (active) setPromotion(response); })
      .catch(() => { if (active) setErrorMessage("프로모션 정보를 불러오지 못했습니다."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [promotionId]);

  const handleDecision = async (approved: boolean) => {
    if (!promotionId) return;
    const detail = rejectReason.trim();
    if (!approved && !detail) {
      setErrorMessage("반려 사유를 입력해 주세요.");
      return;
    }
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      await approveRequesterPromotionFinal(promotionId, approved, detail || undefined);
      navigate("/promotions/requester-final-approvals", { replace: true });
    } catch {
      setErrorMessage(`프로모션 최종안 ${approved ? "승인" : "반려"} 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ReviewDecisionPageFrame breadcrumb="프로모션 > 요청자의 프로모션 최종안 승인" title="요청자의 프로모션 최종안 승인">
      {isLoading ? <p role="status">프로모션 정보를 불러오는 중입니다.</p> : null}
      {!isLoading && promotion ? <div className="promotion-create-layout">
        <div className="promotion-create-fields">
          <FormSection number={1} title="프로모션 기본 정보">
            <label className="promotion-create-field"><span>프로모션 제목</span><input readOnly value={promotion.title || "-"} /></label>
            <label className="promotion-create-field"><span>설명</span><textarea readOnly rows={4} value={promotion.description || "등록된 설명이 없습니다."} /></label>
          </FormSection>
          <FormSection number={2} title="최종안 확인">
            <div className="product-form-two-column">
              <label><span>대상</span><input readOnly value={promotion.targetName || promotion.targetId} /></label>
              <label><span>프로모션 유형</span><input readOnly value={promotion.type} /></label>
              <label><span>프로모션 기간</span><input readOnly value={formatKoreaDateRange(promotion.startAt, promotion.endAt)} /></label>
              <label><span>프로모션 비용</span><input readOnly value={promotion.promotionFee} /></label>
            </div>
            <p className="promotion-create-help">제출된 최종안이 요청 내용과 일치하는지 확인한 뒤 승인 또는 반려해 주세요.</p>
          </FormSection>
          <FormSection number={3} title="제출된 최종안 이미지">
            <PromotionFinalImagePreview imageRef={promotion.imageRef} mobileImageRef={promotion.mobileImageRef} />
          </FormSection>
          <FormSection number={4} title="최종안 반려 사유">
            <label className="promotion-create-field"><span>반려 사유</span><div className="promotion-create-input-count">
              <textarea maxLength={500} placeholder="반려 시 구체적인 수정 요청을 입력해 주세요." rows={4} value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} />
              <small>{rejectReason.length} / 500</small>
            </div></label>
          </FormSection>
        </div>
        <aside className="promotion-create-sidebar">
          <section className="promotion-create-preview">
            <h2>검토 요약</h2>
            <dl>
              <div><dt>프로모션 ID</dt><dd>{promotion.id}</dd></div>
              <div><dt>현재 상태</dt><dd><StatusBadge status={promotion.status} /></dd></div>
              <div><dt>대상 유형</dt><dd><PromotionTargetTypeBadge targetType={promotion.targetType} /></dd></div>
            </dl>
            <p className="promotion-create-notice">승인하면 프로모션 최종안이 다음 승인 단계로 진행됩니다.</p>
          </section>
          <FinalApprovalActions isSubmitting={isSubmitting} onApprove={() => void handleDecision(true)} onReject={() => void handleDecision(false)} />
        </aside>
      </div> : null}
      {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
    </ReviewDecisionPageFrame>
  );
}
