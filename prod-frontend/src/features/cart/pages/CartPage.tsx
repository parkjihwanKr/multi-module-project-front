import { useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import HeaderModal from "../../../components/header/HeaderModal";
import CartItemList from "../components/CartItemList";
import CartPageHeader from "../components/CartPageHeader";
import CartPaymentModal from "../components/CartPaymentModal";
import CartSummary from "../components/CartSummary";
import { formatCartPrice } from "../components/formatCartPrice";
import { useCartPage } from "../hooks/useCartPage";

export default function CartPage() {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<null | { count: number; onConfirm: () => void }>(null);
  const {
    currentPage,
    clearVisibleSelectedItems,
    deleteVisibleSelectedItems,
    selectedItemIds,
    selectedPrice,
    selectedQuantity,
    selectVisibleItems,
    setCurrentPage,
    toggleSelectedItem,
    totalPages,
    totalQuantity,
    updateQuantity,
    visibleCartItems,
  } = useCartPage();

  const requestMockCartPayment = () => {
    setPaymentMessage(`선택한 장바구니 상품 모의 결제가 준비되었습니다. 결제 금액 ${formatCartPrice(selectedPrice)}`);
  };

  const visibleSelectedCount = selectedItemIds.filter((id) => visibleCartItems.some((item) => item.id === id)).length;

  const openDeleteConfirm = (count: number, onConfirm: () => void) => {
    if (count === 0) {
      return;
    }

    setDeleteConfirm({ count, onConfirm });
  };

  return (
    <SiteLayout>
      <section className="cart-page" aria-labelledby="cart-page-title">
        <CartPageHeader totalQuantity={totalQuantity} />

        <div className="cart-page-layout">
          <div className="cart-items-panel">
            <CartItemList
              items={visibleCartItems}
              selectedItemIds={selectedItemIds}
              onClearVisibleSelected={clearVisibleSelectedItems}
              onDeleteSelected={() => openDeleteConfirm(visibleSelectedCount, () => void deleteVisibleSelectedItems())}
              onQuantityChange={updateQuantity}
              onSelectVisible={selectVisibleItems}
              onToggleSelected={toggleSelectedItem}
            />
            <Pagination
              ariaLabel="장바구니 페이지 이동"
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>

          <CartSummary totalPrice={selectedPrice} totalQuantity={selectedQuantity} onOpenPayment={() => setIsPaymentOpen(true)} />
        </div>
        {isPaymentOpen ? (
          <CartPaymentModal
            paymentMessage={paymentMessage}
            totalPrice={selectedPrice}
            onClose={() => setIsPaymentOpen(false)}
            onMockPayment={requestMockCartPayment}
          />
        ) : null}
        {deleteConfirm ? (
          <HeaderModal labelledBy="cart-delete-confirm-title" onClose={() => setDeleteConfirm(null)}>
            <header className="header-modal-header">
              <h2 id="cart-delete-confirm-title">장바구니 삭제</h2>
              <button type="button" aria-label="삭제 확인 모달 닫기" onClick={() => setDeleteConfirm(null)}>
                x
              </button>
            </header>
            <div className="header-modal-content">
              <span className="modal-center-message">총 상품 {deleteConfirm.count}개를 삭제하시겠습니까?</span>
              <div className="modal-action-row">
                <button
                  type="button"
                  onClick={() => {
                    deleteConfirm.onConfirm();
                    setDeleteConfirm(null);
                  }}
                >
                  Y
                </button>
                <button type="button" onClick={() => setDeleteConfirm(null)}>
                  N
                </button>
              </div>
            </div>
          </HeaderModal>
        ) : null}
      </section>
    </SiteLayout>
  );
}
