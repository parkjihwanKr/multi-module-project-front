import { useState } from "react";
import closeIcon from "../../../asset/icon/common/close.svg";
import minusIcon from "../../../asset/icon/common/minus.svg";
import plusIcon from "../../../asset/icon/common/plus.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import type { ProductDetail } from "../api/productDetails";
import { formatProductStatus } from "../constants/productStatus";
import ProductTagLinks from "./ProductTagLinks";

type ProductOrderProps = {
  product: ProductDetail;
  quantity: number;
  totalPrice: number;
  onQuantityChange: (quantity: number) => void;
  onToggleCart: () => void;
  onOpenPayment: () => void;
};

export default function ProductOrder({
  product,
  quantity,
  totalPrice,
  onQuantityChange,
  onToggleCart,
  onOpenPayment,
}: ProductOrderProps) {
  const tags = (product.tags?.length ? product.tags : [product.tag])
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
    .slice(0, 4);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [isOrderUnavailableModalOpen, setIsOrderUnavailableModalOpen] = useState(false);

  const handleOpenPayment = () => {
    if (product.status !== "ON_SALE") {
      setIsOrderUnavailableModalOpen(true);
      return;
    }
    onOpenPayment();
  };

  return (
    <div className="product-detail-panel">
      <span className="product-detail-badge">{formatProductStatus(product.status)}</span>
      <h1 id="product-detail-title">{product.title}</h1>
      <p className="product-detail-rating"><b>평점 : {product.seller.rating}</b></p>
      <ProductTagLinks tags={tags} />
      <dl className="product-detail-price">
        <div><dt>상품 가격</dt><dd>{product.price.toLocaleString("ko-KR")}원</dd></div>
        <div>
          <dt>수량</dt>
          <dd>
            <button type="button" aria-label="상품 수량 감소" onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>
              <img src={minusIcon} alt="" aria-hidden="true" />
            </button>
            <input
              aria-label="상품 수량"
              min={1}
              type="number"
              value={quantity}
              onChange={(event) => onQuantityChange(Math.max(1, Number(event.target.value) || 1))}
            />
            <button type="button" aria-label="상품 수량 증가" onClick={() => onQuantityChange(quantity + 1)}>
              <img src={plusIcon} alt="" aria-hidden="true" />
            </button>
          </dd>
        </div>
        <div>
          <dt>쿠폰 적용</dt>
          <dd>
            <button className="product-coupon-button" type="button" onClick={() => setIsCouponModalOpen(true)}>
              사용 가능한 쿠폰 찾기
            </button>
          </dd>
        </div>
        <div><dt>총 상품 금액</dt><dd>{totalPrice.toLocaleString("ko-KR")}원</dd></div>
      </dl>
      <div className="product-detail-actions">
        <button className="product-cart-button" type="button" onClick={onToggleCart}>
          장바구니 담기
        </button>
        <button className="product-order-button" type="button" onClick={handleOpenPayment}>
          바로 구매하기
        </button>
      </div>
      {isCouponModalOpen ? (
        <HeaderModal labelledBy="coupon-not-ready-modal-title" onClose={() => setIsCouponModalOpen(false)}>
          <header className="header-modal-header">
            <h2 id="coupon-not-ready-modal-title">안내</h2>
            <button type="button" aria-label="미구현 안내 모달 닫기" onClick={() => setIsCouponModalOpen(false)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            <span className="modal-center-message">아직 미구현된 기능입니다.</span>
          </div>
        </HeaderModal>
      ) : null}
      {isOrderUnavailableModalOpen ? (
        <HeaderModal labelledBy="order-unavailable-modal-title" onClose={() => setIsOrderUnavailableModalOpen(false)}>
          <header className="header-modal-header">
            <h2 id="order-unavailable-modal-title">주문 안내</h2>
            <button type="button" aria-label="주문 안내 모달 닫기" onClick={() => setIsOrderUnavailableModalOpen(false)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="header-modal-content">
            <span className="modal-center-message">해당 상품은 주문할 수 없는 상태입니다.</span>
          </div>
        </HeaderModal>
      ) : null}
    </div>
  );
}
