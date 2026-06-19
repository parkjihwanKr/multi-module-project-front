import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";
import { refundOrder } from "../api/refundOrder";
import { orderItems } from "../constants/mockOrders";

const reasonOptions: CommerceSelectOption[] = [
  { label: "단순 변심", value: "CHANGE_MIND" },
  { label: "상품 문제", value: "PRODUCT_ISSUE" },
  { label: "배송 문제", value: "DELIVERY_ISSUE" },
];

export default function OrderRefundPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const [reasonCode, setReasonCode] = useState(reasonOptions[0].value);
  const [reason, setReason] = useState("");
  const [paymentKey, setPaymentKey] = useState(`payment-${orderId ?? "order"}`);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const order = useMemo(() => orderItems.find((item) => item.id === orderId) ?? null, [orderId]);
  const productId = searchParams.get("productId") ?? "product";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!orderId) return;

    setIsSubmitting(true);
    setMessage("");

    try {
      await refundOrder(orderId, {
        idempotencyKey: `REFUND:${orderId}:${Date.now()}`,
        paymentKey,
        productId,
        reason: reason.trim() || undefined,
        reasonCode,
      });
      navigate("/orders/products");
    } catch {
      setMessage("환불 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!order) {
    return (
      <SiteLayout>
        <section className="post-create-page" aria-labelledby="order-refund-title">
          <header>
            <h1 id="order-refund-title">상품 환불</h1>
            <p>환불할 주문을 찾을 수 없습니다.</p>
          </header>
          <Link className="cart-shop-link" to="/orders/products">
            구매 상품으로 이동
          </Link>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="post-create-page" aria-labelledby="order-refund-title">
        <header>
          <h1 id="order-refund-title">상품 환불</h1>
          <p>주문 상품과 환불 사유를 확인한 후 환불을 요청해 주세요.</p>
        </header>
        <form className="post-create-form" onSubmit={handleSubmit}>
          <label>
            <span>상품명</span>
            <input readOnly value={order.title} />
          </label>
          <label>
            <span>주문번호</span>
            <input readOnly value={order.id} />
          </label>
          <label>
            <span>결제 키</span>
            <input required value={paymentKey} onChange={(event) => setPaymentKey(event.target.value)} />
          </label>
          <label>
            <span>환불 사유</span>
            <CommerceSelect ariaLabel="환불 사유" options={reasonOptions} value={reasonCode} onChange={setReasonCode} />
          </label>
          <label>
            <span>상세 사유</span>
            <textarea maxLength={255} rows={6} value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <div className="post-create-actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "요청 중" : "환불 요청"}
            </button>
            <Link to="/orders/products">취소</Link>
          </div>
          {message ? (
            <p className="promotion-form-message" role="status">
              {message}
            </p>
          ) : null}
        </form>
      </section>
    </SiteLayout>
  );
}
