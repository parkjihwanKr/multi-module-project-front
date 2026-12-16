import { formatOrderAmount } from "../utils/orderAmount";
import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { cancelOrder } from "../api/cancelOrder";

const reasonOptions: CommerceSelectOption[] = [
  { label: "주문 정보 입력 실수", value: "ORDER_MISTAKE" },
  { label: "상품을 다시 선택하고 싶어요", value: "CHANGE_MIND" },
  { label: "기타", value: "OTHER" },
];

export default function OrderCancelPage() {
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const [reasonCode, setReasonCode] = useState(reasonOptions[0].value);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const productId = searchParams.get("productId") ?? "";
  const targetType = searchParams.get("targetType") ?? "PRODUCT";
  const itemName = searchParams.get("itemName") ?? "상품";
  const quantity = Math.max(1, Number(searchParams.get("quantity")) || 1);
  const totalPrice = searchParams.get("totalPrice") ?? "0";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderId || !productId || isSubmitting) return;

    setIsSubmitting(true);
    setMessage("");
    try {
      await authorize((accessToken) => cancelOrder(accessToken, orderId, {
        idempotencyKey: crypto.randomUUID(),
        reason: reason.trim() || undefined,
        reasonCode,
        targetId: productId,
        targetType,
      }));
      navigate("/orders/products");
    } catch {
      setMessage("주문 취소에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!orderId || !productId) {
    return (
      <SiteLayout>
        <section className="checkout-page" aria-labelledby="order-cancel-title">
          <header className="checkout-title-row"><div><span>ORDER CANCEL</span><h1 id="order-cancel-title">주문 취소</h1><p>취소할 주문 정보를 찾을 수 없습니다.</p></div></header>
          <Link className="cart-shop-link" to="/orders/products">구매 상품으로 이동</Link>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="checkout-page" aria-labelledby="order-cancel-title">
        <header className="checkout-title-row"><div><span>ORDER CANCEL</span><h1 id="order-cancel-title">주문 취소</h1><p>결제가 완료되기 전 주문만 취소할 수 있습니다.</p></div></header>
        <form className="checkout-layout" onSubmit={handleSubmit}>
          <div className="checkout-main">
            <section className="checkout-card">
              <div className="checkout-section-title"><h2>주문 상품</h2></div>
              <div className="checkout-address">
                <strong>{itemName}</strong>
                <p>주문번호: {orderId}</p>
                <p>상품 유형: {targetType}</p>
                <p>수량: {quantity}개</p>
              </div>
            </section>
            <section className="checkout-card checkout-address-form">
              <div className="checkout-section-title"><h2>취소 사유</h2></div>
              <label>
                <span>취소 사유 선택</span>
                <CommerceSelect ariaLabel="주문 취소 사유" options={reasonOptions} value={reasonCode} onChange={setReasonCode} />
              </label>
              <label>
                <span>상세 사유</span>
                <textarea maxLength={255} rows={5} value={reason} onChange={(event) => setReason(event.target.value)} />
              </label>
            </section>
          </div>
          <aside className="checkout-summary">
            <h2>취소 예정 금액</h2>
            <dl><div><dt>상품 금액</dt><dd>{formatOrderAmount(totalPrice)}원</dd></div><div><dt>수량</dt><dd>{quantity}개</dd></div></dl>
            <div className="checkout-summary-total"><span>취소 예정 금액</span><strong>{formatOrderAmount(totalPrice)}원</strong></div>
            <label><input required type="checkbox" /> 주문 취소 내용을 확인했습니다.</label>
            <button type="submit" disabled={isSubmitting}>{isSubmitting ? "취소 요청 중..." : "주문 취소하기"}</button>
            {message ? <p role="status">{message}</p> : null}
          </aside>
        </form>
      </section>
    </SiteLayout>
  );
}
