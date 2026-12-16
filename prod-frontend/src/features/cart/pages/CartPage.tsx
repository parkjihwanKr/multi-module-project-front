import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import CartItemList from "../components/CartItemList";
import CartPageHeader from "../components/CartPageHeader";
import CartSummary from "../components/CartSummary";
import CartDeleteConfirmModal from "../components/CartDeleteConfirmModal";
import { useCartPage } from "../hooks/useCartPage";

export default function CartPage() {
  const navigate = useNavigate();
  const [deleteConfirm, setDeleteConfirm] = useState<null | { count: number; onConfirm: () => void }>(null);

  const {
    currentPage,
    errorMessage,
    isLoading,
    clearVisibleSelectedItems,
    deleteVisibleSelectedItems,
    selectedItemIds,
    selectedItems,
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
          <CartPageHeader />

          <div className="cart-page-layout">
            <div className="cart-page-main">
              <div className="cart-items-panel">
                {errorMessage ? <p className="cart-page-error" role="alert">{errorMessage}</p> : null}
                {isLoading ? <p className="cart-page-empty" role="status">장바구니를 불러오는 중입니다.</p> : errorMessage && visibleCartItems.length === 0 ? null : <CartItemList
                    items={visibleCartItems}
                    selectedItemIds={selectedItemIds}
                    onClearVisibleSelected={clearVisibleSelectedItems}
                    onDeleteSelected={() => openDeleteConfirm(visibleSelectedCount, () => void deleteVisibleSelectedItems())}
                    onQuantityChange={updateQuantity}
                    onSelectVisible={selectVisibleItems}
                    onToggleSelected={toggleSelectedItem}
                />}

                {!errorMessage && !isLoading && visibleCartItems.length > 0 ? (
                    <Pagination
                        ariaLabel="장바구니 페이지 이동"
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                ) : null}
              </div>

              <section className="cart-recommendations" aria-labelledby="cart-recommendations-title">
                <h2 id="cart-recommendations-title">이런 상품은 어때요?</h2>
                <p>아직 미구현된 개인화 상품 추천입니다.</p>
              </section>
            </div>

            <CartSummary
                totalPrice={selectedPrice}
                totalQuantity={selectedQuantity}
                onOpenPayment={() => navigate(`/checkout?${new URLSearchParams([
                  ["source", "cart"],
                  ...selectedItems.flatMap((item): [string, string][] => [
                    ["cartItemId", item.id],
                    ["cartQuantity", String(item.quantity)],
                  ]),
                ]).toString()}`)}
            />
          </div>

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
