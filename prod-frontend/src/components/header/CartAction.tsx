import { Link } from "react-router-dom";
import cartIcon from "../../asset/icon/cart.svg";
import closeIcon from "../../asset/icon/close.svg";
import HeaderModal from "./HeaderModal";
import { useCartAction } from "../hooks/useCartAction";

const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;

export default function CartAction() {
  const { cartItems, isOpen, setIsOpen, totalPrice } = useCartAction();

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
        <HeaderModal labelledBy="cart-modal-title" onClose={() => setIsOpen(false)}>
          <header className="header-modal-header">
            <h2 id="cart-modal-title">장바구니</h2>
            <button type="button" aria-label="장바구니 모달 닫기" onClick={() => setIsOpen(false)}>
              <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
            </button>
          </header>
          <div className="cart-modal-content">
            <ul className="cart-list">
              {cartItems.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.option}</span>
                  </div>
                  <p>
                    {item.quantity}개 · {formatPrice(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="cart-total">
              <span>예상 결제 금액</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>
            <Link className="cart-shop-link" to="/cart" onClick={() => setIsOpen(false)}>
              장보러 가기
            </Link>
          </div>
        </HeaderModal>
      ) : null}
    </>
  );
}
