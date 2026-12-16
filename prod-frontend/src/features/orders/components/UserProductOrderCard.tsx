import { useState } from "react";
import { Link } from "react-router-dom";
import menuVerticalDotsIcon from "../../../asset/icon/common/menu-vertical-dots.svg";
import { toPublicProductImageUrl } from "../../products/utils/productImage";
import type { MyOrderSummary } from "../api/getMyOrderSummaryPage";
import { formatOrderDateTime, getItemTypeLabel, getOrderProductDetailPath } from "../constants/orderDisplay";
import type { OrderStatus } from "../types/orderStatus";
import OrderStatusBadge from "./OrderStatusBadge";
import { formatOrderAmount } from "../utils/orderAmount";

const refundableOrderStatuses: OrderStatus[] = ["PAID", "SHIPPING", "COMPLETED"];
const cancellableOrderStatuses: OrderStatus[] = ["PAYMENT_PENDING"];
const nonCompletableOrderTypes = new Set(["PROMOTION", "MEME_EMOJI"]);

type UserProductOrderCardProps = {
  order: MyOrderSummary;
  menuOpen: boolean;
  onOrderDetail: (orderId: string) => void;
  onOrderComplete: (order: MyOrderSummary) => void;
  onOrderDelete: (order: MyOrderSummary) => void;
  onMenuToggle: () => void;
  onMenuClose: () => void;
};

export default function UserProductOrderCard({ order, menuOpen, onMenuToggle, onMenuClose, onOrderDetail, onOrderComplete, onOrderDelete }: UserProductOrderCardProps) {
  const itemName = order.itemName ?? order.targetId;
  const productPath = getOrderProductDetailPath(order.targetId, order.targetType);

  return <article className="user-order-card">
    <header className="user-order-card-header">
      <OrderStatusBadge status={order.orderStatus} targetType={isPhysicalOrder(order) ? "PRODUCT" : order.targetType} />
      <h2><Link to={productPath}>{itemName}</Link></h2>
      <div className="user-order-menu">
        <button className="user-order-menu-trigger" type="button" aria-label={`${itemName} 메뉴 열기`} aria-expanded={menuOpen} onClick={onMenuToggle}>
          <img src={menuVerticalDotsIcon} alt="" aria-hidden="true" />
        </button>
        {menuOpen ? <div className="user-order-menu-list" role="menu">
          <button type="button" role="menuitem" onClick={() => { onMenuClose(); onOrderDetail(order.id); }}>주문 상세보기</button>
          <Link role="menuitem" to={productPath} onClick={onMenuClose}>해당 상품 보기</Link>
          {canCompleteOrder(order) ? <button type="button" role="menuitem" onClick={() => { onMenuClose(); onOrderComplete(order); }}>구매확정</button> : null}
          {order.orderStatus === "CONFIRMED" ? <button type="button" role="menuitem" onClick={() => { onMenuClose(); onOrderDelete(order); }}>주문 삭제</button> : null}
          {cancellableOrderStatuses.includes(order.orderStatus) ? <Link role="menuitem" to={`/orders/products/${order.id}/cancel?productId=${encodeURIComponent(order.targetId)}&targetType=${encodeURIComponent(order.targetType)}&itemName=${encodeURIComponent(itemName)}&quantity=${order.quantity}&totalPrice=${order.totalPrice}`} onClick={onMenuClose}>주문 취소</Link> : null}
          {refundableOrderStatuses.includes(order.orderStatus) ? <Link role="menuitem" to={`/orders/products/${order.id}/refund`} onClick={onMenuClose}>{order.refundReviewPending ? "환불 검토 상태 보기" : "주문 환불"}</Link> : null}
        </div> : null}
      </div>
    </header>
    <div className="user-order-product">
      <OrderProductImage imageKey={order.itemCoverImageKey} itemName={itemName} targetType={order.targetType} />
      <dl className="user-order-product-details">
        <div><dt>판매자</dt><dd>{order.itemOwnerNickname ?? "판매자 정보 없음"}</dd></div>
        <div><dt>수량</dt><dd>{order.quantity}개</dd></div>
        <div><dt>가격</dt><dd>{Number(order.price || 0).toLocaleString("ko-KR")}원</dd></div>
        <div><dt>총 가격</dt><dd>{formatOrderAmount(order.totalPrice)}원</dd></div>
        <div><dt>주문 타입</dt><dd>{getItemTypeLabel(order.targetType)}</dd></div>
      </dl>
    </div>
    <footer className="user-order-actions">
      <dl>
        <div><dt>주문 번호</dt><dd>{order.id}</dd></div>
        <div><dt>주문 생성일</dt><dd>{formatOrderDateTime(order.createdAt)}</dd></div>
        <div><dt>결제 완료일</dt><dd>{formatOrderDateTime(order.paidAt ?? order.createdAt)}</dd></div>
      </dl>
      {order.orderStatus === "CONFIRMED" && <p>환불·반품은 <a href="tel:02-0000-0000">고객센터 02-0000-0000</a>로 문의해 주세요. 일반 문의는 <button type="button" onClick={() => window.dispatchEvent(new Event("open-ai-customer-support"))}>AI 고객센터</button>에서 확인할 수 있습니다.</p>}
    </footer>
  </article>;
}

function canCompleteOrder(order: MyOrderSummary): boolean {
  if (order.refundReviewPending) return false;
  const normalizedType = order.targetType.trim().toUpperCase().replaceAll("-", "_");
  if (isPhysicalOrder(order)) return order.orderStatus === "COMPLETED";
  if (normalizedType === "ORDER") return false;
  return order.orderStatus === "PAID" && !nonCompletableOrderTypes.has(normalizedType);
}

function isPhysicalOrder(order: MyOrderSummary) {
  return order.targetType.toUpperCase() === "PRODUCT" || (order.targetType === "ORDER"
    && !!order.items?.length && order.items.every((line) => line.targetType === "PRODUCT"));
}

function OrderProductImage({ imageKey, itemName, targetType }: { imageKey: string | null; itemName: string; targetType: string }) {
  const [isImageFailed, setIsImageFailed] = useState(false);
  const imageUrl = toPublicProductImageUrl(imageKey);
  return <div className="user-order-thumb">
    {imageUrl && !isImageFailed ? <img src={imageUrl} alt={`${itemName} 상품 이미지`} onError={() => setIsImageFailed(true)} /> : <span aria-label="상품 이미지 없음">{getItemTypeLabel(targetType)}</span>}
  </div>;
}
