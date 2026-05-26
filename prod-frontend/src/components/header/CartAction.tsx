import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getCartItems } from "../../features/cart/api/getCartItems";
import type { CartItem } from "../../features/cart/types";
import HeaderModal from "./HeaderModal";

const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;

export default function CartAction() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    void getCartItems().then(setCartItems);
  }, [isOpen]);

  const totalPrice = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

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
        <span className="cart-icon" aria-hidden="true" />
      </button>
      {isOpen ? (
        <HeaderModal labelledBy="cart-modal-title" onClose={() => setIsOpen(false)}>
          <header className="header-modal-header">
            <h2 id="cart-modal-title">장바구니</h2>
            <button type="button" aria-label="장바구니 모달 닫기" onClick={() => setIsOpen(false)}>
              ×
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
