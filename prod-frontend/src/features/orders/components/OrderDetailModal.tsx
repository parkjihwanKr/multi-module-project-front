import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import { getOrder, type OrderDetail } from "../api/getOrder";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { getItemTypeLabel } from "../constants/orderDisplay";
import { formatOrderAmount } from "../utils/orderAmount";

type OrderDetailModalProps = {
  onClose: () => void;
  orderId: string;
};

export default function OrderDetailModal({ onClose, orderId }: OrderDetailModalProps) {
  const { authorize, authStatus } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setIsLoading(false);
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getOrder(accessToken, orderId))
      .then((response) => {
        if (isActive) setOrder(response);
      })
      .catch(() => {
        if (isActive) setMessage("주문 상세 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [authStatus, authorize, orderId]);

  const imageUrl = order ? toPublicProductImageUrl(order.itemCoverImageKey) : null;

  return (
    <HeaderModal className="order-detail-modal" labelledBy="order-detail-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="order-detail-title">주문 상세 보기</h2>
        <button type="button" aria-label="주문 상세 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      {isLoading ? <p className="product-detail-empty">주문 상세 정보를 불러오고 있습니다.</p> : null}
      {!isLoading && !order ? <p className="product-detail-empty">{message || "주문 정보를 찾을 수 없습니다."}</p> : null}
      {order ? <section className="order-detail-page" aria-labelledby="order-detail-title">
        <div className="order-detail-layout">
          <section className="order-detail-product-card">
            <div className="checkout-section-title order-detail-section-title">
              <h3>주문 상품</h3>
              <OrderStatusBadge status={order.orderStatus} targetType={order.targetType === "ORDER"
                && order.items?.length && order.items.every((item) => item.targetType === "PRODUCT")
                ? "PRODUCT" : order.targetType} />
            </div>
            <div className="order-detail-product-content">
              <div className="order-detail-product-image">{imageUrl ? <img src={imageUrl} alt={`${order.itemName ?? "상품"} 이미지`} /> : <span>상품 이미지 없음</span>}</div>
              <div className="order-detail-product-info">
                <h2 className="order-detail-ellipsis" title={order.itemName ?? order.targetId}>{order.itemName ?? order.targetId}</h2>
                <div className="order-detail-product-meta"><span><b>판매자 :</b> {order.itemOwnerNickname ?? "-"}</span><span>상품 유형: {getItemTypeLabel(order.targetType)}</span></div>
                <div className="order-detail-price-row"><span>상품 {order.quantity}개</span><strong>{formatOrderAmount(order.totalPrice)}원</strong></div>
              </div>
            </div>
          </section>
          <aside className="order-detail-summary">
            <h3>주문 정보</h3>
            <dl>
              <div><dt>주문 번호</dt><dd className="order-detail-ellipsis" title={order.id}>{order.id}</dd></div>
              <div><dt>주문일</dt><dd>{formatDateTime(order.createdAt)}</dd></div>
              <div><dt>결제일</dt><dd>{formatDateTime(order.paidAt)}</dd></div>
              {order.refundReviewPending && <div><dt>배송 후 환불</dt><dd>검토 중</dd></div>}
              {order.returnShippingCost != null && <div><dt>반환 비용</dt><dd>{formatOrderAmount(order.returnShippingCost)}원</dd></div>}
              {order.approvedRefundAmount != null && <div><dt>확정 환급액</dt><dd>{formatOrderAmount(order.approvedRefundAmount)}원</dd></div>}
            </dl>
            <div className="checkout-summary-total"><span>총 주문 금액</span><strong>{formatOrderAmount(order.totalPrice)}원</strong></div>
          </aside>
          <section className="order-detail-delivery-card">
            <div className="checkout-section-title order-detail-section-title"><h3>배송 정보</h3></div>
            {order.recipientName || order.recipientAddress || order.recipientPhoneNumber ? (
              <div className="order-detail-delivery-content">
                <div><strong>{order.recipientName ?? "수령인 정보 없음"}</strong><p>{order.recipientAddress ?? "배송지 정보 없음"}</p><p>{order.recipientPhoneNumber ?? "-"}{order.shippingMemo ? ` · 배송 메모: ${order.shippingMemo}` : ""}</p></div>
              </div>
            ) : (
              <div className="order-detail-delivery-content is-empty"><div><strong>수령인 정보 없음</strong><p>수령인 정보가 제공되지 않았습니다.</p></div></div>
            )}
          </section>
          {order.cancelledAt || order.cancelReason ? <section className="order-detail-cancel-card"><div className="checkout-section-title order-detail-section-title"><h3>취소 정보</h3></div><p>취소 일시: {formatDateTime(order.cancelledAt)}</p><p>취소 사유: {order.cancelReason ?? "-"}</p></section> : null}
        </div>
      </section> : null}
    </HeaderModal>
  );
}

function formatDateTime(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR");
}
