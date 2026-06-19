import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import cartIcon from "../../asset/icon/cart/cart.svg";
import closeIcon from "../../asset/icon/common/close.svg";
import HeaderModal from "./HeaderModal";
import ModalPagination from "./ModalPagination";
import { useCartAction } from "../hooks/useCartAction";

const MODAL_ITEMS_PER_PAGE = 15;
const formatPrice = (price: number) => `${price.toLocaleString("ko-KR")}원`;

export default function CartAction() {
  const { cartItems, isOpen, setIsOpen, totalPrice } = useCartAction();
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(cartItems.length / MODAL_ITEMS_PER_PAGE));
  const shouldPaginate = cartItems.length > MODAL_ITEMS_PER_PAGE;

  const visibleCartItems = useMemo(() => {
    if (!shouldPaginate) {
      return cartItems;
    }

    const startIndex = (currentPage - 1) * MODAL_ITEMS_PER_PAGE;
    return cartItems.slice(startIndex, startIndex + MODAL_ITEMS_PER_PAGE);
  }, [cartItems, currentPage, shouldPaginate]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentPage(1);
    }
  }, [isOpen]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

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
              {visibleCartItems.map((item) => (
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
              장바구니로 가기
            </Link>
            {shouldPaginate ? (
                <ModalPagination
                    ariaLabel="장바구니 모달 페이지 이동"
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            ) : null}
          </div>
        </HeaderModal>
      ) : null}
    </>
  );
}
