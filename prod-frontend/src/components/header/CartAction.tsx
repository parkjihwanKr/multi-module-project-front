import cartIcon from "../../asset/icon/cart/cart.svg";
import cartCat from "../../asset/logo/cart-cat.png";
import ActionSummaryModal from "./ActionSummaryModal";
import ModalButton from "../ModalButton";
import { useCartAction } from "../hooks/useCartAction";

const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;
const itemTypeLabel = (itemType: string) => {
  if (!itemType) return "상품";
  switch (itemType.replaceAll("-", "_").toUpperCase()) {
    case "PRODUCT": return "상품";
    case "EMOJI": return "이모지";
    case "MEME_EMOJI": return "밈모지";
    default: return itemType;
  }
};

export default function CartAction() {
  const { cartItems, errorMessage, isLoading, isOpen, setIsOpen, totalPrice } = useCartAction();
  const displayedItems = isLoading || errorMessage ? [] : cartItems;
  const totalQuantity = displayedItems.reduce((quantity, item) => quantity + item.quantity, 0);
  return (
    <>
      <button
        className="header-icon-button"
        type="button"
        aria-label="장바구니"
        aria-expanded={isOpen}
        aria-controls="cart-modal"
        onClick={() => setIsOpen(true)}
      >
        <img className="cart-icon" src={cartIcon} alt="" aria-hidden="true" />
      </button>
      {isOpen ? (
        <ActionSummaryModal className="cart-header-modal" titleId="cart-modal-title" title="장바구니" eyebrow="CART" description={isLoading ? "장바구니를 불러오는 중입니다." : displayedItems.length ? `${displayedItems.length}종의 상품이 담겨 있습니다.` : "담아둔 상품을 여기에서 확인할 수 있습니다."} viewAllTo="/cart" closeLabel="장바구니 모달 닫기" onClose={() => setIsOpen(false)}>
          <div className="cart-modal-content">
            <ul className="cart-list" aria-label="장바구니 상품">
              {isLoading || errorMessage ? <li className="cart-empty-state" role={errorMessage ? "alert" : "status"}>
                <img src={cartCat} alt="" aria-hidden="true" />
                <strong>{isLoading ? "장바구니를 불러오는 중입니다." : errorMessage}</strong>
                <span>{isLoading ? "잠시만 기다려 주세요." : "잠시 후 다시 확인해 주세요."}</span>
              </li> : displayedItems.length ? displayedItems.map((item) => (
                  <li className="cart-modal-item" key={item.id}>
                    <div className="cart-modal-item-image" aria-hidden="true">
                      <span>{item.name.slice(0, 1)}</span>
                      {item.imageUrl ? <img src={item.imageUrl} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : null}
                    </div>
                    <div className="cart-modal-item-copy">
                      <span className="cart-modal-item-type">{itemTypeLabel(item.option)}</span>
                      <strong>{item.name}</strong>
                      <span className="cart-modal-item-unit-price">{formatPrice(item.price)} · {item.quantity}개</span>
                    </div>
                    <strong className="cart-modal-item-price">{formatPrice(item.price * item.quantity)}</strong>
                  </li>
              )) : (
                <li className="cart-empty-state">
                  <img src={cartCat} alt="" aria-hidden="true" />
                  <strong>장바구니가 비어 있습니다.</strong>
                  <span>마음에 드는 상품을 담아보세요.</span>
                </li>
              )}
            </ul>
            <div className="cart-total">
              <span>예상 결제 금액 <small>{displayedItems.length}종 · {totalQuantity}개</small></span>
              <strong>{formatPrice(displayedItems.length ? totalPrice : 0)}</strong>
            </div>
            <div className="cart-modal-actions">
              <ModalButton color="white" to="/products/all" onClick={() => setIsOpen(false)}>계속 쇼핑</ModalButton>
              {displayedItems.length ? <ModalButton to="/cart" onClick={() => setIsOpen(false)}>주문하기</ModalButton> : null}
            </div>
          </div>
        </ActionSummaryModal>
      ) : null}
    </>
  );
}
