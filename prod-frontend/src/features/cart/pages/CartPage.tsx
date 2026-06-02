import { useState } from "react";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import CartItemList from "../components/CartItemList";
import CartPageHeader from "../components/CartPageHeader";
import CartPaymentModal from "../components/CartPaymentModal";
import CartSummary from "../components/CartSummary";
import CartDeleteConfirmModal from "../components/CartDeleteConfirmModal";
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

  const visibleSelectedCount =
      selectedItemIds.filter((id) => visibleCartItems.some((item) => item.id === id)).length;

  const openDeleteConfirm = (count: number, onConfirm: () => void) => {
    if (count === 0) return;
    setDeleteConfirm({ count, onConfirm });
  };

  const closeDeleteConfirm = () => {
    setDeleteConfirm(null);
  };

  const confirmDelete = () => {
    deleteConfirm?.onConfirm();
    setDeleteConfirm(null);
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

            <CartSummary
                totalPrice={selectedPrice}
                totalQuantity={selectedQuantity}
                onOpenPayment={() => setIsPaymentOpen(true)}
            />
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
              <CartDeleteConfirmModal
                  count={deleteConfirm.count}
                  onClose={closeDeleteConfirm}
                  onConfirm={confirmDelete}
              />
          ) : null}
        </section>
      </SiteLayout>
  );
}