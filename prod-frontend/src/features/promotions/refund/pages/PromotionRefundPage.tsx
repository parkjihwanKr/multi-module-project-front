import { useParams } from "react-router-dom";
import RefundPage from "../../../refund/components/RefundPage";
import { usePromotionRefund } from "../hooks/usePromotionRefund";

export default function PromotionRefundPage() {
  const { promotionId } = useParams();
  const { isLoading, refundPageProps } = usePromotionRefund(promotionId);

  if (isLoading) return <p className="promotion-form-message">프로모션 정보를 불러오는 중입니다.</p>;
  if (!refundPageProps) return <p className="promotion-form-message">환불할 프로모션을 찾을 수 없습니다.</p>;
  return <RefundPage {...refundPageProps} />;
}
