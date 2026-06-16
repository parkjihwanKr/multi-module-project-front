import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import CartItemList from "../components/CartItemList";
import CartPageHeader from "../components/CartPageHeader";
import CartSummary from "../components/CartSummary";
import CartDeleteConfirmModal from "../components/CartDeleteConfirmModal";
import { useCartPage } from "../hooks/useCartPage";
import { products } from "../../products/constants/mockProducts";

export default function CartPage() {
  const navigate = useNavigate();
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
                onOpenPayment={() => navigate("/checkout?source=cart")}
            />
          </div>

          <section className="cart-recommendations" aria-labelledby="cart-recommendations-title">
            <h2 id="cart-recommendations-title">이런 상품은 어때요?</h2>
            <div>
              {products.slice(0, 5).map((product, index) => (
                <article key={product.id}>
                  <Link to={`/products/${product.id}`}><span>{product.imageLabel}</span><strong>{product.title}</strong></Link>
                  <small>{(9900 + index * 3000).toLocaleString("ko-KR")}원</small>
                </article>
              ))}
            </div>
          </section>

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
