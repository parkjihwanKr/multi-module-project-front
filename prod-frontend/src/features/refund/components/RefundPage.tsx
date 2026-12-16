import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CommerceSelect from "../../../components/CommerceSelect";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { getStatusPresentation } from "../../../constants/status";
import { refundReasonOptions } from "../constants/refund";
import type { RefundPageProps } from "../types/refundPage";

export default function RefundPage({
  amount,
  backPath,
  breadcrumb,
  paymentKey,
  requiresReturnReview,
  existingReview,
  returnShippingCost,
  approvedRefundAmount,
  canRequestRefund = true,
  status,
  submitErrorMessage,
  targetId,
  targetLabel,
  targetName,
  targetTypeLabel,
  title,
  onRefund,
}: RefundPageProps) {
  const navigate = useNavigate();
  const [reasonCode, setReasonCode] = useState(refundReasonOptions[0].value);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [reviewPending, setReviewPending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    try {
      const result = await onRefund(reasonCode, reason.trim());
      if (result?.reviewPending) {
        setReviewPending(true);
        setMessage("배송 후 환불 요청을 접수했습니다. 반환 비용과 최종 환급액은 검토 후 안내됩니다.");
      } else {
        navigate(backPath);
      }
    } catch {
      setMessage(submitErrorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="promotion-create-page refund-page" aria-labelledby="refund-title">
        <header className="promotion-create-header">
          <div><p>{breadcrumb}</p><div className="promotion-create-title-row"><h1 id="refund-title">{title}</h1></div></div>
        </header>
        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="환불 대상">
              <div className="promotion-create-product-preview refund-target-preview">
                <div><strong title={targetName}>{targetName}</strong><span title={targetId}>{targetId}</span></div>
                <span className="promotion-create-selected-count">{targetTypeLabel}</span>
              </div>
            </FormSection>
            <FormSection number={2} title="환불 정보">
              <label className="promotion-create-field"><span>현재 상태</span><input readOnly value={getStatusPresentation(status).label} /></label>
              <label className="promotion-create-field"><span>주문 비용</span><input readOnly value={`${Number(amount || 0).toLocaleString("ko-KR")}원`} /></label>
              <label className="promotion-create-field"><span>주문번호</span><input readOnly value={targetId} /></label>
              <label className="promotion-create-field"><span>결제 키</span><input readOnly value={paymentKey} /></label>
            </FormSection>
            <FormSection number={3} title="환불 사유">
              <label className="promotion-create-field"><span>환불 사유 *</span><CommerceSelect ariaLabel="환불 사유" options={refundReasonOptions} value={reasonCode} onChange={setReasonCode} /></label>
              <label className="promotion-create-field">
                <span>환불 상세 사유</span>
                <div className="promotion-create-input-count"><textarea maxLength={255} rows={4} value={reason} onChange={(event) => setReason(event.target.value)} /><small>{reason.length} / 255</small></div>
              </label>
            </FormSection>
          </div>
          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview refund-summary"><h2>환불 요약 <span aria-hidden="true" /></h2><dl>
              <div><dt>환불 대상</dt><dd title={targetName}>{targetName}</dd></div>
              <div><dt>현재 상태</dt><dd>{getStatusPresentation(status).label}</dd></div>
              <div><dt>주문번호</dt><dd title={targetId}>{targetId}</dd></div>
              {returnShippingCost != null && <div><dt>반환 비용</dt><dd>{returnShippingCost.toLocaleString("ko-KR")}원</dd></div>}
              {approvedRefundAmount != null && <div><dt>확정 환급액</dt><dd>{approvedRefundAmount.toLocaleString("ko-KR")}원</dd></div>}
              <div><dt>결제 키</dt><dd title={paymentKey}>{paymentKey}</dd></div>
              <div><dt>환불 상세 사유</dt><dd title={reason.trim() || "입력 전"}>{reason.trim() || "입력 전"}</dd></div>
            </dl></section>
            {requiresReturnReview && <p>{reasonCode === "CHANGE_MIND"
              ? "단순변심은 실제 반환 비용이 확인된 경우 환급액에서 공제될 수 있습니다."
              : "상품 하자·오배송 등 판매 측에 책임이 있는 경우 반환 비용은 판매 측이 부담합니다."}</p>}
            {existingReview && <p role="status">배송 후 환불 검토 중입니다.</p>}
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting || reviewPending || existingReview || !canRequestRefund}>{isSubmitting ? "요청 중" : "환불 요청"}</button>
            {message ? <p className="promotion-form-message" role="status">{message}</p> : null}
          </aside>
        </form>
      </section>
    </SiteLayout>
  );
}
