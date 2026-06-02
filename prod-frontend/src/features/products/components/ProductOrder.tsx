import { useState } from "react";
import { Link } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import minusIcon from "../../../asset/icon/common/minus.svg";
import plusIcon from "../../../asset/icon/common/plus.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import type { ProductDetail } from "../api/productDetails";

type ProductOrderProps = {
  product: ProductDetail;
  quantity: number;
  totalPrice: number;
  cartMessage: string;
  onQuantityChange: (quantity: number) => void;
  onAddCart: () => void;
  onOpenPayment: () => void;
};

function normalizeTag(tag: string) {
  return tag.replace(/^#/, "").toLowerCase();
}

export default function ProductOrder({
  product,
  quantity,
  totalPrice,
  cartMessage,
  onQuantityChange,
  onAddCart,
  onOpenPayment,
}: ProductOrderProps) {
  const tags = (product.tags?.length ? product.tags : [product.tag]).slice(0, 3);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);

  return (
    <div className="product-detail-panel">
      <h1 id="product-detail-title">{product.title}</h1>
      <div className="product-detail-tag-list" aria-label="상품 태그">
        {tags.map((tag) => (
          <Link
            className="product-detail-tag-link"
            key={tag}
            title={tag}
            to={`/products?tag=${encodeURIComponent(normalizeTag(tag))}`}
          >
            <span>{tag}</span>
          </Link>
        ))}
      </div>
      <dl className="product-detail-price">
        <div>
          <dt>상품당 가격</dt>
          <dd>{product.price.toLocaleString("ko-KR")}원</dd>
        </div>
        <div>
          <dt>상품 갯수</dt>
          <dd>
            <button type="button" aria-label="상품 갯수 감소" onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>
              <img src={minusIcon} alt="" aria-hidden="true" />
            </button>
            <input
              aria-label="상품 갯수"
              min={1}
              type="number"
              value={quantity}
              onChange={(event) => onQuantityChange(Math.max(1, Number(event.target.value) || 1))}
            />
            <button type="button" aria-label="상품 갯수 증가" onClick={() => onQuantityChange(quantity + 1)}>
              <img src={plusIcon} alt="" aria-hidden="true" />
            </button>
          </dd>
        </div>
        <div>
          <dt>쿠폰 적용 여부</dt>
          <dd>
            <button className="product-coupon-button" type="button" onClick={() => setIsCouponModalOpen(true)}>
              적용할 수 있는 쿠폰 찾기
            </button>
          </dd>
        </div>
        <div>
          <dt>상품 총 가격</dt>
          <dd>{totalPrice.toLocaleString("ko-KR")}원</dd>
        </div>
      </dl>
      <div className="product-detail-actions">
        <button className="product-cart-button" type="button" onClick={onAddCart}>
          장바구니 담기
        </button>
        <button className="product-order-button" type="button" onClick={onOpenPayment}>
          상품 주문하기
        </button>
      </div>
      {cartMessage ? <p className="product-cart-message">{cartMessage}</p> : null}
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
    </div>
  );
}
