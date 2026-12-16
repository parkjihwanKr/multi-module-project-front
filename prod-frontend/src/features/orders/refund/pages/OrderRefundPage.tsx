import { Link, useParams } from "react-router-dom";
import RefundPage from "../../../refund/components/RefundPage";
import { useOrderRefund } from "../hooks/useOrderRefund";

export default function OrderRefundPage() {
  const { orderId } = useParams();
  const { data: refundPageProps, loadFailed } = useOrderRefund(orderId);

  if (!refundPageProps) {
    return <section className="promotion-create-page"><p className="promotion-form-message">{loadFailed || !orderId ? "환불할 주문을 찾을 수 없습니다." : "주문 정보를 불러오는 중입니다."}</p><Link to="/orders/products">구매 상품으로 이동</Link></section>;
  }

  return <RefundPage {...refundPageProps} />;
}
