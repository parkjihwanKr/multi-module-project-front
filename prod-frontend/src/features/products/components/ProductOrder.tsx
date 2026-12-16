import { useState } from "react";
import closeIcon from "../../../asset/icon/common/close.svg";
import minusIcon from "../../../asset/icon/common/minus.svg";
import plusIcon from "../../../asset/icon/common/plus.svg";
import NotImplementedModal from "../../../components/NotImplementedModal";
import HeaderModal from "../../../components/header/HeaderModal";
import type { ProductDetail } from "../api/productDetails";
import { formatProductStatus } from "../constants/productStatus";
import StockAvailabilityModal from "../../../components/StockAvailabilityModal";
import { productColors } from "../constants/productColors";
import type { ProductColorCode } from "../constants/types";
import ProductTagLinks from "./ProductTagLinks";

type ProductOrderProps = {
  product: ProductDetail;
  quantity: number;
  totalPrice: number;
  onQuantityChange: (quantity: number) => void;
  onToggleCart: () => void;
  isCartAdded: boolean;
  isCartStatusKnown: boolean;
  isCartToggling: boolean;
  onOpenPayment: () => void;
  selectedColor: string;
  selectedSize: string;
  onOptionsChange: (color: string, size: string) => void;
  availableQty?: number;
  selectionError: string;
};

export default function ProductOrder({
  product,
  quantity,
  totalPrice,
  onQuantityChange,
  onToggleCart,
  isCartAdded,
  isCartStatusKnown,
  isCartToggling,
  onOpenPayment,
  selectedColor,
  selectedSize,
  onOptionsChange,
  availableQty,
  selectionError,
}: ProductOrderProps) {
  const tags = (product.tags?.length ? product.tags : [product.tag])
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`))
    .slice(0, 4);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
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
      <p className="product-detail-rating"><b>조회수 : {(product.viewCount ?? 0).toLocaleString("ko-KR")}</b></p>
      <ProductTagLinks tags={tags} />
      <dl className="product-detail-price">
        <div><dt>상품 가격</dt><dd>{product.price.toLocaleString("ko-KR")}원</dd></div>
        <div>
          <dt>수량</dt>
          <dd>
            <button type="button" aria-label="상품 수량 감소" disabled={quantity <= 1} onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>
              <img src={minusIcon} alt="" aria-hidden="true" />
            </button>
            <input
              aria-label="상품 수량"
              min={1}
              max={availableQty}
              step={1}
              type="number"
              value={quantity}
              onChange={(event) => onQuantityChange(Number(event.target.value))}
            />
            <button type="button" aria-label="상품 수량 증가" disabled={availableQty !== undefined && quantity >= availableQty} onClick={() => onQuantityChange(quantity + 1)}>
              <img src={plusIcon} alt="" aria-hidden="true" />
            </button>
          </dd>
        </div>
        {product.kind === "product" ? <>
          <div className="product-quantity-stock"><dt className="sr-only">선택한 옵션 재고</dt><dd role="status">{availableQty !== undefined && selectedColor && selectedSize
            ? `주문 가능 ${availableQty.toLocaleString("ko-KR")}개` : "재고 조회에서 색상과 사이즈를 선택해 주세요."}</dd></div>
          <div><dt>색상/사이즈 재고</dt><dd><button className="product-coupon-button" type="button" onClick={() => setIsStockModalOpen(true)}>조회</button></dd></div>
        </> : null}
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
      {selectionError ? <p className="product-option-message" role="status">{selectionError}</p> : null}
      <div className="product-detail-actions">
        <button className="product-cart-button" type="button" disabled={isCartToggling}
          aria-pressed={isCartStatusKnown ? isCartAdded : undefined} onClick={onToggleCart}>
          {!isCartStatusKnown ? "장바구니 확인" : isCartAdded ? "장바구니에서 제거" : "장바구니 담기"}
        </button>
        <button className="product-order-button" type="button" onClick={handleOpenPayment}
          disabled={product.status === "TEMPORARILY_SOLD_OUT" || product.status === "SOLD_OUT"}>
          {product.status === "TEMPORARILY_SOLD_OUT" ? "임시 품절" : product.status === "SOLD_OUT" ? "품절" : "바로 구매하기"}
        </button>
      </div>
      {product.status === "TEMPORARILY_SOLD_OUT" ? (
        <p role="status">다른 주문이 재고를 점유하고 있습니다. 결제 대기가 종료되면 다시 구매할 수 있습니다.</p>
      ) : null}
      {isCouponModalOpen ? <NotImplementedModal title="쿠폰 안내" onClose={() => setIsCouponModalOpen(false)} /> : null}
      {isStockModalOpen ? <StockAvailabilityModal
        options={(product.variants ?? []).map((variant) => ({ id: `${variant.color}#${variant.size}`, color: variant.color,
          swatch: productColors[variant.color as ProductColorCode]?.swatch ?? "transparent", size: variant.size,
          quantity: variant.availableQty ?? variant.quantity }))}
        selectedId={`${selectedColor}#${selectedSize}`} onSelect={(option) => onOptionsChange(option.color, option.size)}
        onClose={() => setIsStockModalOpen(false)} /> : null}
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
